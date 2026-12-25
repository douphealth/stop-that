import type { Guide, GuideText, GuideVariant } from "@/lib/guides";

const ORIGIN = "https://stopthat.shop";
const strip = (s: string) =>
  s.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

function article(page: GuideText, url: string) {
  return {
    "@type": "TechArticle",
    "@id": `${url}#article`,
    headline: page.title,
    description: page.description,
    abstract: strip(page.answer),
    url,
    inLanguage: "en",
    dateModified: page.read,
    author: { "@id": `${ORIGIN}/#organization` },
    publisher: { "@id": `${ORIGIN}/#organization` },
    mainEntityOfPage: { "@id": `${url}#webpage` },
    citation: page.sources.map((s) => s.url),
  };
}

const out = (graph: object[]) =>
  JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");

/** One article, and one HowTo per device with its anchor. Only what the page shows. */
export function guideJsonLd(guide: Guide, variants: GuideVariant[]): string {
  const url = `${ORIGIN}/fix/${guide.slug}`;
  return out([
    article(guide, url),
    ...variants.map(({ id, label, fix }) => ({
      "@type": "HowTo",
      "@id": `${url}#${id}`,
      name: variants.length > 1 ? `${guide.title} (${label})` : guide.title,
      totalTime: `PT${parseInt(fix.estimatedTime, 10) || 1}M`,
      isPartOf: { "@id": `${url}#article` },
      step: fix.steps.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
    })),
  ]);
}

export const appPageJsonLd = (page: GuideText): string =>
  out([article(page, `${ORIGIN}/apps/${page.slug}`)]);
