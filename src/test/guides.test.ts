import { describe, expect, it } from "vitest";
import { isAdPage } from "@/lib/ad-entry";
import { fixes } from "@/lib/fixes";
import { guideJsonLd } from "@/lib/guide-jsonld";
import { appPages, fixLink, guidePages, movedFix, placeOf } from "@/lib/guide-links";
import { appGuides, findGuide, guides, plain, variantsOf } from "@/lib/guides";
import { seoPreflight } from "@/lib/seo-edge";
import { seoPages } from "@/lib/seo-pages";

const all = [...guides, ...appGuides];
const get = (url: string) => seoPreflight(new Request(url));

describe("joined fix pages", () => {
  it("shows every fix of the catalogue on exactly one page", () => {
    const shown = guides.flatMap((g) => g.variants.map((v) => v.fix));
    expect(shown).toHaveLength(new Set(shown).size);
    expect([...shown].sort()).toEqual(fixes.map((f) => f.slug).sort());
  });
  it("only joins fixes of the same app, and gives each its own anchor", () => {
    for (const g of guides) {
      expect(variantsOf(g).every((v) => v.fix.app === g.app)).toBe(true);
      expect(new Set(g.variants.map((v) => v.id)).size).toBe(g.variants.length);
    }
  });
  it("keeps the small index in step with the text files", () => {
    expect(guidePages).toEqual(
      guides.map(({ slug, app, title, variants }) => ({
        slug,
        app,
        title,
        fixes: Object.fromEntries(variants.map((v) => [v.fix, v.id])),
      })),
    );
    expect(appPages).toEqual(appGuides.map(({ slug, app, title }) => ({ slug, app, title })));
  });
  it("has no two pages with the same address, title, description, lead or answer", () => {
    for (const key of ["slug", "title", "description", "lead", "answer"] as const)
      expect(new Set(all.map((g) => g[key])).size).toBe(all.length);
  });
  it("has text of its own on every page: no paragraph stands on two pages", () => {
    const seen = new Map<string, string>();
    for (const g of all)
      for (const s of g.sections)
        for (const b of s.body)
          for (const t of "text" in b ? [b.text] : b.list) {
            expect(seen.get(t), `${g.slug}: ${t}`).toBeUndefined();
            seen.set(t, g.slug);
          }
    for (const g of all)
      expect(
        plain(JSON.stringify([g.lead, g.answer, g.sections, g.table])).split(/\s+/).length,
        g.slug,
      ).toBeGreaterThan(280);
  });
  it("links only to pages and anchors that exist", () => {
    for (const g of all) {
      for (const [, path = ""] of JSON.stringify(g).matchAll(/\]\((\/[^)]*)\)/g)) {
        const [, section, slug, hash] =
          /^\/(fix|apps)\/([a-z0-9-]+)(?:#([a-z0-9-]+))?$/.exec(path) ?? [];
        const target =
          section === "apps"
            ? appPages.find((p) => p.slug === slug)
            : guides.find((p) => p.slug === slug);
        expect(target, `${g.slug} -> ${path}`).toBeDefined();
        if (hash)
          expect(
            guides.find((p) => p.slug === slug)?.variants.some((v) => v.id === hash),
            path,
          ).toBe(true);
      }
      expect(
        g.related.every((r) => r !== g.slug && guidePages.some((p) => p.slug === r)),
        g.slug,
      ).toBe(true);
    }
  });
  it("reaches every fix page from another page, not only from the directory", () => {
    const linked = new Set(
      all.flatMap((g) => [
        ...g.related,
        ...[...JSON.stringify(g).matchAll(/\]\(\/fix\/([a-z0-9-]+)/g)].map((m) => m[1]),
      ]),
    );
    expect(guides.map((g) => g.slug).filter((s) => !linked.has(s))).toEqual([]);
  });
  it("names a source and a reading date on every page", () => {
    for (const g of all)
      expect(g.sources.length > 0 && g.sources.every((s) => s.read <= g.read), g.slug).toBe(true);
  });
  it("puts valid structured data on the page, with the anchor of each device", () => {
    const found = findGuide("youtube-next-video-autoplay");
    if (!found) throw new Error("missing");
    const graph = JSON.parse(guideJsonLd(found.guide, found.variants))["@graph"] as {
      "@id": string;
    }[];
    expect(graph.map((n) => n["@id"].split("/fix/")[1])).toEqual([
      "youtube-next-video-autoplay#article",
      "youtube-next-video-autoplay#android",
      "youtube-next-video-autoplay#iphone",
    ]);
  });
});

describe("old addresses", () => {
  const moved = fixes.filter((f) => placeOf(f.slug)?.page !== f.slug);
  it("answers every old address with one permanent redirect to the right anchor, in every form", () => {
    expect(moved.length).toBeGreaterThan(50);
    for (const f of moved) {
      const place = placeOf(f.slug);
      const target = `https://stopthat.shop/fix/${place?.page}`;
      for (const [url, query] of [
        [`https://stopthat.shop/fix/${f.slug}`, ""],
        [`https://stopthat.shop/fix/${f.slug}/`, ""],
        [`https://www.stopthat.shop/fix/${f.slug}`, ""],
        [`https://stopthat-6ci.pages.dev/fix/${f.slug}/`, ""],
        [`https://stopthat.shop/fix/${f.slug}?utm_source=x&app=${f.app}`, "?utm_source=x"],
      ] as const) {
        const r = get(url);
        expect(r?.status).toBe(301);
        expect(r?.headers.get("location")).toBe(`${target}${query}#${place?.anchor}`);
      }
      expect(movedFix(`/fix/${place?.page}`)).toBeNull();
    }
  });
  it("leaves the pages that kept their address alone", () => {
    for (const p of guidePages)
      expect(get(`https://stopthat.shop/fix/${p.slug}`), p.slug).toBeNull();
    expect(get("https://stopthat.shop/fix/no-such-fix")).toBeNull();
  });
  it("still knows the keys of fixes that people saved or silenced", () => {
    for (const f of fixes)
      expect(
        guidePages.some((p) => p.slug === fixLink(f.slug).params.slug),
        f.slug,
      ).toBe(true);
  });
});

describe("what search engines and the ad service see", () => {
  it("lists every page once in the sitemap, and no old address", () => {
    const paths = seoPages().map((p) => p.path);
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths).toHaveLength(guides.length + appGuides.length + 5);
    expect(paths.filter((p) => movedFix(p))).toEqual([]);
  });
  it("allows ads on the directory, fix pages and app pages only", () => {
    const at = (p: string) => isAdPage(new URL(p, "https://stopthat.shop"));
    expect(
      [
        "/",
        "/?utm_source=x",
        ...all.map((g) => (guides.includes(g as never) ? `/fix/${g.slug}` : `/apps/${g.slug}`)),
      ].every(at),
    ).toBe(true);
    expect(
      [
        "/about",
        "/contact",
        "/terms",
        "/privacy",
        "/?q=nothing",
        "/fix/no-such-fix",
        "/fix",
        "/apps/iphone/x",
      ].some(at),
    ).toBe(false);
  });
  it("serves the full text for assistants from the same pages", async () => {
    const text = await get("https://stopthat.shop/llms-full.txt")?.text();
    for (const g of guides) expect(text).toContain(`URL: https://stopthat.shop/fix/${g.slug}\n`);
    expect(text).not.toContain("undefined");
    expect(text).not.toContain("**");
  });
});
