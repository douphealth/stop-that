import { createFileRoute } from "@tanstack/react-router";
import { SitePage, type SiteSection } from "@/components/SitePage";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of use | STOP THAT!" },
      {
        name: "description",
        content:
          "The terms for using STOP THAT!: what the instructions are, what they are not, who decides about your settings, ads, partner links and names of other companies.",
      },
      { property: "og:title", content: "Terms of use | STOP THAT!" },
      {
        property: "og:description",
        content:
          "The terms for using STOP THAT!: what the instructions are, what they are not, who decides about your settings, ads, partner links and names of other companies.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SitePage
      title="Terms of use"
      lead="Short version: use the site freely, read the official page before you change something important, and decide for yourself."
      sections={sections}
    />
  ),
});

const sections: SiteSection[] = [
  [
    "Using the site",
    "The site is free and needs no account. You may read it, print it and link to any page. Please do not load it with automatic requests in a way that slows it down for others.",
  ],
  [
    "What the instructions are",
    "They are general information, written from the help pages that are linked at the end of each guide. They have not been tried on a device. Menus differ by version, region, maker and account, and companies change them without telling us. If a step and your screen disagree, follow the official page.",
  ],
  [
    "Your decision",
    "You change your own settings, and you see best what you need. Be careful with alerts that are there for your safety, such as warnings from the authorities, messages from a bank or codes for signing in. Our notes on what still gets through, and what does not, are meant to help you decide.",
  ],
  [
    "No guarantee",
    "We offer the site as it is. We do not promise that it is complete, free of mistakes or always online. As far as the law allows, we are not liable for loss or damage that comes from using it or from not being able to use it. Rights that the law gives you and that cannot be excluded stay as they are.",
  ],
  [
    "Names of other companies",
    "Names of apps, phones and systems belong to their owners. They are used here only to say which product a page is about. None of these companies runs, checks or sponsors this site.",
  ],
  [
    "Ads and links",
    "Google places ads on some pages. Partner links are marked, and we may earn a commission from them. For the pages of other companies, their own terms and privacy rules apply.",
  ],
  [
    "Changes",
    "These terms were last changed on 25 December 2026. If they change again, the new date will stand here. Questions go through the [contact page](/contact).",
  ],
];
