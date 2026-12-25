import { fixes } from "@/lib/fixes";
import { appGuides, guides } from "@/lib/guides";
import { SEO } from "@/seo.config";

export type SeoPage = {
  path: string;
  title: string;
  section?: string;
  desc?: string;
  lastmod?: string;
};

// Date of the last change to the pages that are not built from the catalogue.
const PAGES_UPDATED = "2026-12-25";
const latest = guides.reduce((max, g) => (g.read > max ? g.read : max), PAGES_UPDATED);

/** Every address that should be found: feeds /sitemap.xml and /llms.txt. */
export function seoPages(): SeoPage[] {
  return [
    {
      path: "/",
      title: `STOP THAT!: ${fixes.length} source-backed fixes for annoying apps`,
      section: "Start here",
      desc: SEO.description,
      lastmod: latest,
    },
    ...appGuides.map((p) => ({
      path: `/apps/${p.slug}`,
      title: p.title,
      section: "Start here",
      desc: p.description,
      lastmod: p.read,
    })),
    ...guides.map((g) => ({
      path: `/fix/${g.slug}`,
      title: g.title,
      section: `${g.app} fixes`,
      desc: g.description,
      lastmod: g.read,
    })),
    {
      path: "/about",
      title: "About STOP THAT! and how a page is made",
      section: "About the site",
      desc: "Where the steps come from, what the labels mean and how the site is paid for.",
      lastmod: PAGES_UPDATED,
    },
    {
      path: "/contact",
      title: "Contact",
      section: "About the site",
      desc: "How to report a wrong or missing step.",
      lastmod: PAGES_UPDATED,
    },
    {
      path: "/terms",
      title: "Terms of use",
      section: "About the site",
      desc: "What the instructions are and what they are not.",
      lastmod: PAGES_UPDATED,
    },
    {
      path: "/privacy",
      title: "Privacy policy",
      section: "About the site",
      desc: "What is stored in your browser, and which services see a request.",
      lastmod: PAGES_UPDATED,
    },
  ];
}
