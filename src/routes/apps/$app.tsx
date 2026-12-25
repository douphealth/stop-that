import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  GuideIntro,
  GuideLinks,
  GuideSections,
  GuideSources,
  GuideTable,
  GuideTop,
} from "@/components/GuideParts";
import { appPageJsonLd } from "@/lib/guide-jsonld";

const FALLBACK = "Page unavailable | STOP THAT!";

/** Overview for the few apps with enough fixes to need one: which switch for which annoyance. */
export const Route = createFileRoute("/apps/$app")({
  loader: async ({ params }) => {
    const { findAppGuide } = await import("@/lib/guides");
    const page = findAppGuide(params.app);
    if (!page) throw notFound();
    return { page };
  },
  head: ({ loaderData }) => {
    const page = loaderData?.page;
    return {
      meta: [
        { title: page ? `${page.title} | STOP THAT!` : FALLBACK },
        { name: "description", content: page?.description ?? "This page is unavailable." },
        { property: "og:title", content: page?.title ?? FALLBACK },
        {
          property: "og:description",
          content: page?.description ?? "Return to the STOP THAT! directory.",
        },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      scripts: page ? [{ type: "application/ld+json", children: appPageJsonLd(page) }] : [],
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-5 py-32 text-center">
      <h1 className="text-4xl font-bold">There is no page for that app.</h1>
      <Link to="/" className="mt-6 inline-block text-primary">
        ← Back to all fixes
      </Link>
    </div>
  ),
  component: AppPage,
});

function AppPage() {
  const { page } = Route.useLoaderData();
  return (
    <article key={page.slug} className="mx-auto max-w-3xl px-5 pt-10 animate-rise">
      <GuideTop app={page.app} here={page.title} />
      <GuideIntro page={page} stepsRead={page.read} />
      <GuideTable table={page.table} />
      <GuideSections sections={page.sections} />
      <GuideSources page={page} />
      <GuideLinks heading="Other places to look" slugs={page.related} />
    </article>
  );
}
