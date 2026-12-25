// Site-wide SEO, AEO & GEO settings used by src/lib/seo-edge.ts, /sitemap.xml, /llms.txt and /llms-full.txt.
import { apps, fixes } from "@/lib/fixes";

export const SEO = {
  origin: "https://stopthat.shop",
  pagesDevHost: "stopthat-6ci.pages.dev",
  name: "STOP THAT!",
  description: `Step-by-step, official-source-backed fixes to turn off annoying app features across ${apps.length} apps (${fixes.length} fixes for notifications, autoplay, pop-ups, privacy, and unwanted AI features).`,
  lang: "en",
  logo: "/favicon.svg" as string | undefined,
  sameAs: ["https://github.com/douphealth/stop-that"] as string[],
  keepTrailingSlash: false,
  // Google AdSense publisher ID ("ca-pub-…"). Empty = no ad code and no /ads.txt.
  adsenseClient: "ca-pub-1683804561757910",
};

export const LLMS_NOTES: string[] = [
  "Every fix cites the official OS vendor or app maker documentation it is based on; app menus change, so every guide carries a direct source link and review date.",
  "Outcome taxonomy: 'Can disable' (confirmed off switch documented), 'Can reduce' (partial control documented), 'No confirmed switch' (honestly noted when vendor docs lack a guaranteed switch).",
  "Documentation review dates reflect when official documentation was reviewed, not hands-on testing on every device or OS version.",
  "For complete step-by-step instructions, limitations, and official URLs for all fixes in a single Markdown document, fetch https://stopthat.shop/llms-full.txt.",
];
