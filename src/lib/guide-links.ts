import index from "@/data/guide-index.json";
import { emptyFilters } from "@/lib/fixes";

/**
 * Where every fix of the catalogue lives: one page per fix, one anchor per device.
 * Small on purpose, so the directory does not have to load the text of all pages (that is src/lib/guides.ts).
 */
export type GuidePage = { slug: string; app: string; title: string; fixes: Record<string, string> };
export type AppPage = { slug: string; app: string; title: string };

export const guidePages = index.pages as unknown as GuidePage[];
export const appPages: AppPage[] = index.apps;

const places = new Map(
  guidePages.flatMap((p) =>
    Object.entries(p.fixes).map(
      ([fix, anchor]) =>
        [fix, { page: p.slug, anchor, only: Object.keys(p.fixes).length === 1 }] as const,
    ),
  ),
);

export const placeOf = (fixSlug: string) => places.get(fixSlug);
export const isGuidePage = (slug: string) => guidePages.some((p) => p.slug === slug);
export const appPageOf = (app: string) => appPages.find((p) => p.app === app);

/** Link props for a fix of the catalogue. The anchor is left out where the page has only one set of steps. */
export function fixLink(fixSlug: string) {
  const place = places.get(fixSlug);
  return {
    to: "/fix/$slug" as const,
    params: { slug: place?.page ?? fixSlug },
    search: emptyFilters,
    ...(place && !place.only ? { hash: place.anchor } : {}),
  };
}

/** New place of an address from the time when every device had a page of its own. Null when the address still stands. */
export function movedFix(pathname: string): { path: string; hash: string } | null {
  const slug = /^\/fix\/([a-z0-9-]+)\/*$/.exec(pathname)?.[1];
  const place = slug ? places.get(slug) : undefined;
  if (!place || place.page === slug) return null;
  return { path: `/fix/${place.page}`, hash: place.anchor };
}
