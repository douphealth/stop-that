import { createFileRoute } from "@tanstack/react-router";
import { SitePage, type SiteSection } from "@/components/SitePage";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact | STOP THAT!" },
      {
        name: "description",
        content:
          "Report a wrong or missing step on STOP THAT!: where to write, what to include so that it can be checked, and what this site cannot do for you.",
      },
      { property: "og:title", content: "Contact | STOP THAT!" },
      {
        property: "og:description",
        content:
          "Report a wrong or missing step on STOP THAT!: where to write, what to include so that it can be checked, and what this site cannot do for you.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SitePage
      title="Contact"
      lead="A menu has moved, a switch is gone, or something here is simply wrong? Tell us, and the page can be corrected."
      sections={sections}
    />
  ),
});

const sections: SiteSection[] = [
  [
    "Where to write",
    "The list of fixes is kept in a public project on GitHub. Open the [list of issues](https://github.com/douphealth/stop-that/issues) and choose New issue. You need a free GitHub account for that.",
    "What you write there can be read by everybody. Please leave out phone numbers, addresses and pictures of private messages. It is the only contact route of this site at the moment; there is no form and no e-mail address.",
  ],
  [
    "What helps to check a report",
    [
      "The address of the page, or the name of the app and the thing that annoys you.",
      "Your device and its system version, for example the model of the phone and the number under Software update.",
      "The words you see in the menu where our step says something else. The exact wording matters more than a long description.",
      "Your country and the language of the phone, because some switches exist only in certain regions.",
    ],
  ],
  [
    "Suggest a new fix",
    "Name the app and the annoyance. A link to the help page of the maker is the best start, since every fix here needs an official source. Without one we can only list it as not confirmed.",
  ],
  [
    "What we cannot do",
    "We do not work for any of the companies named here. We cannot open a locked account, cancel a subscription, change a setting on your device or pass a complaint on. For these the help pages linked at the end of each guide are the right door.",
  ],
  [
    "Questions about your data",
    "The site has no accounts, so there is no profile to ask for. Saved fixes are only in your own browser. What the hosting service, the fonts and the ads involve is described in the [privacy policy](/privacy).",
  ],
];
