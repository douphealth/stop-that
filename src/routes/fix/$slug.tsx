import {
  createFileRoute,
  Link,
  notFound,
  redirect,
  stripSearchParams,
} from "@tanstack/react-router";
import { emptyFilters } from "@/lib/fixes";
import { filterSearch } from "@/lib/filter-search";
import { FixSteps } from "@/components/FixSteps";
import {
  GuideIntro,
  GuideLinks,
  GuideSections,
  GuideSources,
  GuideTable,
  GuideTop,
} from "@/components/GuideParts";
import { OfferSlot } from "@/components/OfferSlot";
import { StatusBadge } from "@/components/StatusBadge";
import { DATA_REMOVAL_CATEGORIES, FOCUS_BLOCKER_CATEGORIES } from "@/monetize.config";
import { useSilenced } from "@/lib/app-theme";
import { appPageOf, movedFix } from "@/lib/guide-links";
import { guideJsonLd } from "@/lib/guide-jsonld";
import { useSaved } from "@/lib/saved";

const FALLBACK = "Fix unavailable | STOP THAT!";

export const Route = createFileRoute("/fix/$slug")({
  validateSearch: filterSearch,
  search: { middlewares: [stripSearchParams(emptyFilters)] },
  beforeLoad: ({ search, params }) => {
    // Addresses from the time of one page per device. The edge (src/lib/seo-edge.ts) answers them first;
    // this is for links followed inside the site and for browsers with an old copy open.
    const moved = movedFix(`/fix/${params.slug}`);
    if (moved) {
      throw redirect({
        to: "/fix/$slug",
        params: { slug: moved.path.slice(5) },
        hash: moved.hash,
        search: emptyFilters,
        statusCode: 301,
      });
    }
    // A fix page never depends on directory filters. Filtered variants (e.g. ?app=WhatsApp)
    // were being crawled as separate URLs, so send them permanently to the clean address.
    const hasFilter = (Object.keys(emptyFilters) as (keyof typeof emptyFilters)[]).some(
      (k) => search[k] !== emptyFilters[k],
    );
    if (hasFilter)
      throw redirect({ to: "/fix/$slug", params, search: emptyFilters, statusCode: 301 });
  },
  loader: async ({ params }) => {
    // Loaded on demand, so the directory does not carry the text of all pages.
    const { findGuide } = await import("@/lib/guides");
    const found = findGuide(params.slug);
    if (!found) throw notFound();
    return found;
  },
  head: ({ loaderData }) => {
    const guide = loaderData?.guide;
    return {
      meta: [
        { title: guide ? `${guide.title} | STOP THAT!` : FALLBACK },
        { name: "description", content: guide?.description ?? "This fix is unavailable." },
        { property: "og:title", content: guide?.title ?? FALLBACK },
        {
          property: "og:description",
          content: guide?.description ?? "Return to the STOP THAT! directory.",
        },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      scripts: loaderData
        ? [
            {
              type: "application/ld+json",
              children: guideJsonLd(loaderData.guide, loaderData.variants),
            },
          ]
        : [],
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-5 py-32 text-center">
      <h1 className="text-4xl font-bold">That fix doesn't exist.</h1>
      <Link to="/" className="mt-6 inline-block text-primary">
        ← Back to all fixes
      </Link>
    </div>
  ),
  component: FixPage,
});

function FixPage() {
  const { guide, variants } = Route.useLoaderData();
  // One pair of hooks for the whole page: two cards with a copy each would overwrite each other's saved list.
  const { saved, toggle } = useSaved();
  const { silenced, toggleSilenced, markSilenced } = useSilenced();
  const several = variants.length > 1;
  const statuses = [...new Set(variants.map((v) => v.fix.status))];
  const categories = new Set(variants.map((v) => v.fix.category));
  const hub = appPageOf(guide.app);

  return (
    <article key={guide.slug} className="mx-auto max-w-3xl px-5 pt-10 animate-rise">
      <GuideTop
        app={guide.app}
        here={guide.title}
        badges={statuses.map((s) => (
          <StatusBadge key={s} status={s} />
        ))}
      />
      <GuideIntro page={guide} stepsRead={variants[0]?.fix.reviewed ?? guide.read} />

      {several && (
        <nav aria-label="Go to the steps for" className="mt-8">
          <ul className="flex flex-wrap gap-2">
            {variants.map((v) => (
              <li key={v.id}>
                <a
                  href={`#${v.id}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-border bg-card/70 px-5 text-sm font-semibold transition hover:border-primary/60 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {v.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {variants.map((v) => (
        <FixSteps
          key={v.fix.slug}
          variant={v}
          heading={several ? v.label : "Instructions"}
          silenced={silenced.includes(v.fix.slug)}
          saved={saved.includes(v.fix.slug)}
          onSilence={() => toggleSilenced(v.fix.slug)}
          onAllDone={() => markSilenced(v.fix.slug)}
          onSave={() => toggle(v.fix.slug)}
        />
      ))}

      <GuideSections sections={guide.sections} />
      <GuideTable table={guide.table} />
      <GuideSources page={guide} />

      {[...categories].some((c) => FOCUS_BLOCKER_CATEGORIES.has(c)) && (
        <OfferSlot id="focus-blocker" context={guide.app} />
      )}
      {[...categories].some((c) => DATA_REMOVAL_CATEGORIES.has(c)) && (
        <OfferSlot id="data-removal" context={guide.app} />
      )}

      <GuideLinks heading="Often needed next" slugs={guide.related} appPage={hub} />
    </article>
  );
}
