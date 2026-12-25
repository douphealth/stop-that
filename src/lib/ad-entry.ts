import { appPages, isGuidePage } from "@/lib/guide-links";

/**
 * Pages that may load the ad script: the directory, the fix pages and the app pages.
 * About, contact, terms, privacy, filtered lists and error pages stay without ads.
 * The publisher id is announced on every page by a meta tag and in /ads.txt.
 */
export function isAdPage({ pathname, search }: URL): boolean {
  if (pathname === "/")
    return search === "" || !/[?&](q|app|category|platform|outcome|saved)=/.test(search);
  const [, section, slug = "", rest] = pathname.split("/");
  if (rest !== undefined) return false;
  if (section === "fix") return isGuidePage(slug);
  return section === "apps" && appPages.some((p) => p.slug === slug);
}
