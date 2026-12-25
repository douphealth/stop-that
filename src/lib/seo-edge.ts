// Edge SEO, AEO & GEO layer (runs in src/server.ts around the TanStack Start handler).
// - 301s the production *.pages.dev host and www to the canonical domain (duplicate-content fix)
// - 301s trailing-slash URLs to the slash-less canonical form
// - 301s the old one-device fix addresses to the device's anchor on the joined page, in one hop from any host
// - Serves /llms-full.txt (complete Markdown knowledge base for AI assistants & answer engines)
// - Serves /ads.txt when AdSense is configured; the ad script only goes on pages named in src/lib/ad-entry.ts
// - Ensures every indexable HTML page has a self-referencing canonical + og:url + og:image on the canonical host
// - Adds a rich site-wide JSON-LD graph (Organization, WebSite + SearchAction, WebPage + Speakable, BreadcrumbList)
import { SEO, LLMS_NOTES } from "../seo.config";
import { isAdPage } from "./ad-entry";
import { emptyFilters, fixes, statusLabel } from "./fixes";
import { appPageOf, guidePages, movedFix } from "./guide-links";
import { appGuides, guides, plain, variantsOf, type GuideText } from "./guides";

type Rewriter = {
  on(selector: string, handlers: Record<string, (x: never) => void>): Rewriter;
  transform(r: Response): Response;
};
type RewriterCtor = new () => Rewriter;

const ORIGIN = SEO.origin.replace(/\/$/, "");
const ADSENSE = String((SEO as { adsenseClient?: string }).adsenseClient ?? "").trim();
const CANON_HOST = new URL(ORIGIN).hostname;
const OG_IMAGE = `${ORIGIN}${(SEO as { ogImage?: string }).ogImage ?? "/og-image.png"}`;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function canonicalPath(pathname: string) {
  return pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
}

function pageMarkdown(page: GuideText, path: string, steps: string[]): string[] {
  const lines = [
    `## ${page.title}`,
    "",
    `URL: ${ORIGIN}${path}`,
    `Official pages read: ${page.read}`,
    "",
    page.answer,
    "",
    ...steps,
  ];
  for (const s of page.sections) {
    lines.push(`### ${s.heading}`, "");
    for (const b of s.body)
      lines.push(...("text" in b ? [plain(b.text)] : b.list.map((x) => `- ${plain(x)}`)), "");
  }
  lines.push(
    `### ${page.table.caption}`,
    "",
    `| ${page.table.head.join(" | ")} |`,
    `|${page.table.head.map(() => " --- |").join("")}`,
  );
  for (const row of page.table.rows) lines.push(`| ${row.map(plain).join(" | ")} |`);
  lines.push(
    "",
    "Sources:",
    ...page.sources.map((s) => `- [${s.label}](${s.url}) (read ${s.read})`),
    "",
  );
  return lines;
}

function buildLlmsFullMarkdown(): string {
  return [
    `# ${SEO.name}: all pages in one file`,
    "",
    `> ${SEO.description}`,
    "",
    `Site: ${ORIGIN} (${fixes.length} fixes on ${guides.length} pages)`,
    "",
    ...LLMS_NOTES.map((n) => `- ${n}`),
    "",
    ...guides.flatMap((g) =>
      pageMarkdown(
        g,
        `/fix/${g.slug}`,
        variantsOf(g).flatMap(({ id, label, more, fix }) => [
          `### ${g.variants.length > 1 ? label : "Steps"} (${statusLabel[fix.status]}, ${fix.estimatedTime}, ${ORIGIN}/fix/${g.slug}#${id})`,
          "",
          ...fix.steps.map((step, i) => `${i + 1}. ${step}`),
          "",
          ...((more ?? fix.important) ? [plain(more ?? fix.important ?? ""), ""] : []),
        ]),
      ),
    ),
    ...appGuides.flatMap((p) => pageMarkdown(p, `/apps/${p.slug}`, [])),
  ].join("\n");
}

/** Redirects and edge-served AI/SEO documents that run before rendering. */
export function seoPreflight(request: Request): Response | null {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const url = new URL(request.url);
  const host = url.hostname.toLowerCase();

  if (url.pathname === "/llms-full.txt") {
    return new Response(buildLlmsFullMarkdown(), {
      headers: {
        "content-type": "text/markdown; charset=utf-8",
        "cache-control": "public, max-age=3600",
        "x-robots-tag": "index, follow",
      },
    });
  }

  if (ADSENSE && url.pathname === "/ads.txt") {
    return new Response(`google.com, ${ADSENSE.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0\n`, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "public, max-age=3600",
      },
    });
  }

  const moved = movedFix(url.pathname);
  if (moved) {
    // Built by hand, because the anchor has to survive. Tracking tags stay, old directory filters go.
    for (const key of Object.keys(emptyFilters)) url.searchParams.delete(key);
    return new Response(null, {
      status: 301,
      headers: {
        location: `${ORIGIN}${moved.path}${url.search}#${moved.hash}`,
        "cache-control": "public, max-age=3600",
      },
    });
  }

  const redirectHosts = [SEO.pagesDevHost, `www.${CANON_HOST}`].filter(Boolean) as string[];
  if (redirectHosts.includes(host)) {
    return Response.redirect(`${ORIGIN}${url.pathname}${url.search}`, 301);
  }
  if (
    host === CANON_HOST &&
    url.pathname.length > 1 &&
    url.pathname.endsWith("/") &&
    !SEO.keepTrailingSlash
  ) {
    return Response.redirect(`${ORIGIN}${canonicalPath(url.pathname)}${url.search}`, 301);
  }
  return null;
}

const cleanTitle = (t: string) =>
  t
    .replace(
      new RegExp(`\\s*[|—–-]\\s*${SEO.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}.*$`, "i"),
      "",
    )
    .trim() || t.trim();
const decode = (s: string) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

function graph(url: URL, title: string, description: string, existing: string) {
  const path = canonicalPath(url.pathname);
  const pageUrl = `${ORIGIN}${path}`;
  const nodes: Record<string, unknown>[] = [];
  if (!/"Organization"/.test(existing)) {
    nodes.push({
      "@type": "Organization",
      "@id": `${ORIGIN}/#organization`,
      name: SEO.name,
      url: `${ORIGIN}/`,
      ...(SEO.logo ? { logo: { "@type": "ImageObject", url: `${ORIGIN}${SEO.logo}` } } : {}),
      ...(SEO.sameAs?.length ? { sameAs: SEO.sameAs } : {}),
    });
  }
  if (!/"WebSite"/.test(existing)) {
    nodes.push({
      "@type": "WebSite",
      "@id": `${ORIGIN}/#website`,
      name: SEO.name,
      url: `${ORIGIN}/`,
      description: SEO.description,
      inLanguage: SEO.lang,
      publisher: { "@id": `${ORIGIN}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${ORIGIN}/?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    });
  }
  const segs = path.split("/").filter(Boolean);
  // Only addresses that exist: there is no /fix or /apps page to point to.
  const guide = segs[0] === "fix" ? guidePages.find((p) => p.slug === segs[1]) : undefined;
  const hub = guide && appPageOf(guide.app);
  const crumbs = [
    { name: "Home", item: `${ORIGIN}/` },
    ...(hub ? [{ name: hub.app, item: `${ORIGIN}/apps/${hub.slug}` }] : []),
    ...(segs.length ? [{ name: cleanTitle(title), item: pageUrl }] : []),
  ];
  const hasCrumbs = segs.length > 0 && !/"BreadcrumbList"/.test(existing);
  if (!/"WebPage"|"CollectionPage"|"AboutPage"|"FAQPage"|"Article"/.test(existing)) {
    nodes.push({
      "@type": "WebPage",
      "@id": `${pageUrl}#webpage`,
      url: pageUrl,
      name: cleanTitle(title),
      ...(description ? { description } : {}),
      isPartOf: { "@id": `${ORIGIN}/#website` },
      inLanguage: SEO.lang,
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: ["h1", "[data-aeo-answer]"],
      },
      ...(hasCrumbs ? { breadcrumb: { "@id": `${pageUrl}#breadcrumb` } } : {}),
    });
  }
  if (hasCrumbs) {
    nodes.push({
      "@type": "BreadcrumbList",
      "@id": `${pageUrl}#breadcrumb`,
      itemListElement: crumbs.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.name,
        item: c.item,
      })),
    });
  }
  return nodes.length
    ? JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(/</g, "\\u003c")
    : "";
}

/** Rewrites successful HTML responses. Safe no-op where HTMLRewriter is unavailable (dev/tests). */
export function seoRewrite(request: Request, response: Response): Response {
  const Ctor = (globalThis as unknown as { HTMLRewriter?: RewriterCtor }).HTMLRewriter;
  if (!Ctor || request.method !== "GET" || response.status !== 200) return response;
  if (!(response.headers.get("content-type") ?? "").includes("text/html")) return response;
  const url = new URL(request.url);
  if (url.hostname !== CANON_HOST) return response;
  const canonical = `${ORIGIN}${canonicalPath(url.pathname)}`;
  const s = {
    canonical: false,
    ogUrl: false,
    robots: false,
    noindex: false,
    ogImage: false,
    twCard: false,
    title: "",
    desc: "",
    ld: "",
  };
  const onCanon = (h: string | null) => !h || !h.startsWith(ORIGIN);
  return new Ctor()
    .on('link[rel="canonical"]', {
      element: (el: {
        getAttribute(n: string): string | null;
        setAttribute(n: string, v: string): void;
      }) => {
        s.canonical = true;
        if (onCanon(el.getAttribute("href"))) el.setAttribute("href", canonical);
      },
    })
    .on('meta[property="og:url"]', {
      element: (el: {
        getAttribute(n: string): string | null;
        setAttribute(n: string, v: string): void;
      }) => {
        s.ogUrl = true;
        if (onCanon(el.getAttribute("content"))) el.setAttribute("content", canonical);
      },
    })
    .on('meta[name="robots"]', {
      element: (el: { getAttribute(n: string): string | null }) => {
        s.robots = true;
        if (/noindex/i.test(el.getAttribute("content") ?? "")) s.noindex = true;
      },
    })
    .on('meta[name="author"][content="Lovable"]', {
      element: (el: { remove(): void }) => el.remove(),
    })
    .on('meta[name="twitter:site"][content="@Lovable"]', {
      element: (el: { remove(): void }) => el.remove(),
    })
    .on('meta[property="og:image"]', {
      element: () => {
        s.ogImage = true;
      },
    })
    .on('meta[name="twitter:card"]', {
      element: (el: {
        getAttribute(n: string): string | null;
        setAttribute(n: string, v: string): void;
      }) => {
        s.twCard = true;
        if (!s.ogImage && el.getAttribute("content") === "summary")
          el.setAttribute("content", "summary_large_image");
      },
    })
    .on('meta[name="description"]', {
      element: (el: { getAttribute(n: string): string | null }) => {
        s.desc = el.getAttribute("content") ?? "";
      },
    })
    .on("title", {
      text: (t: { text: string }) => {
        s.title += t.text;
      },
    })
    .on('script[type="application/ld+json"]', {
      text: (t: { text: string }) => {
        s.ld += t.text;
      },
    })
    .on("head", {
      element: (el: {
        onEndTag(cb: (end: { before(html: string, o: { html: boolean }): void }) => void): void;
      }) => {
        el.onEndTag((end) => {
          if (s.noindex) return;
          let html = "";
          if (!s.canonical) html += `<link rel="canonical" href="${canonical}"/>`;
          if (!s.ogUrl) html += `<meta property="og:url" content="${canonical}"/>`;
          html += `<link rel="alternate" type="text/plain" title="LLMs.txt AI Index" href="${ORIGIN}/llms.txt"/>`;
          if (!s.ogImage) {
            const alt = esc(decode(s.title) || SEO.name);
            html += `<meta property="og:image" content="${OG_IMAGE}"/><meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/><meta property="og:image:alt" content="${alt}"/><meta name="twitter:image" content="${OG_IMAGE}"/>`;
            if (!s.twCard) html += `<meta name="twitter:card" content="summary_large_image"/>`;
          }
          if (!s.robots)
            html += `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"/>`;
          if (ADSENSE) html += `<meta name="google-adsense-account" content="${ADSENSE}"/>`;
          if (ADSENSE && isAdPage(url))
            html += `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE}" crossorigin="anonymous"></script>`;
          if (html) end.before(html, { html: true });
        });
      },
    })
    .on("body", {
      element: (el: {
        onEndTag(cb: (end: { before(html: string, o: { html: boolean }): void }) => void): void;
      }) => {
        el.onEndTag((end) => {
          if (s.noindex) return;
          const json = graph(url, decode(s.title), decode(s.desc), s.ld);
          if (json)
            end.before(`<script type="application/ld+json">${json}</script>`, { html: true });
        });
      },
    })
    .transform(response);
}
