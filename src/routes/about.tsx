import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SitePageSections, type SiteSection } from "@/components/SitePage";
import { apps, fixes } from "@/lib/fixes";
import { appPages, guidePages } from "@/lib/guide-links";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About and editorial standards | STOP THAT!" },
      {
        name: "description",
        content:
          "What STOP THAT! is, how a page is made from official help pages, what the labels mean, how the site is paid for and how to report a mistake.",
      },
      { property: "og:title", content: "Editorial standards | STOP THAT!" },
      {
        property: "og:description",
        content: "Short answers. Long-term trust. How every fix is sourced.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

const items = [
  [
    "Official sources only",
    "Every entry starts from documentation by the OS vendor or app maker, and links to it.",
  ],
  [
    "Honest labels",
    "Can disable: a documented switch exists. Can reduce: it helps but may not fully stop it. No confirmed switch: we say so.",
  ],
  [
    "Dated reviews",
    "The date on a page is the day on which the linked help pages were read. It does not say that somebody tried the steps on a phone that day.",
  ],
  [
    "Evidence, not invented verification",
    "Reading a manual and trying a switch are two different things. We have done the first. Tested versions and names of testers are not given, because there are none to give.",
  ],
  [
    "No AI guessing",
    "Search is deterministic matching against a curated list. Nothing invents a menu path.",
  ],
  [
    "We don't touch your phone",
    "This is a guide. Nothing here changes your settings remotely, and saved fixes stay in your browser.",
  ],
];

function About() {
  const disableCount = fixes.filter((f) => f.status === "disable").length;
  const reduceCount = fixes.filter((f) => f.status === "reduce").length;
  const unconfCount = fixes.filter((f) => f.status === "unconfirmed").length;

  const sections: SiteSection[] = [
    [
      "What you find here",
      `Every page answers one question: how do I stop this one thing, and what do I lose if I do? There are ${fixes.length} fixes for ${apps.length} apps and systems on ${guidePages.length} pages. The iPhone, Android and computer versions of a fix share a page, so you can compare them. For ${appPages
        .map((p) => p.app)
        .join(", ")
        .replace(
          /, ([^,]*)$/,
          " and $1",
        )} there is an overview as well, because those have the most switches.`,
    ],
    [
      "How a page is made",
      "We start with the help page of the company that makes the app or the phone, and take the steps from there. Then we add what such a page often leaves open: what still gets through, which other name the menu may have, what to do if it is missing, and how to go back.",
      "At the end of each page you find the help pages it was written from. If a company’s help site could not be opened on the day of the review, the page says so and keeps the older date. At the moment that is the case for the phone steps of Reddit and Discord.",
    ],
    [
      "What we leave out",
      "Tricks that need another app, a changed system or somebody’s password. Advice to block a whole app when a smaller switch exists. And switches that we could not find in an official source: then the page carries the label No confirmed switch instead of a guess.",
    ],
    [
      "How the site is paid for",
      "Google places ads on the directory and on the pages with instructions. On some pages about privacy there is a partner link. It is marked as such, and we may earn a commission if you buy something through it. Neither decides which fixes are listed or what label they get.",
    ],
    [
      "If something is wrong",
      "Menus move with almost every update, so mistakes are to be expected. Please tell us through the [contact page](/contact). The [privacy policy](/privacy) and the [terms of use](/terms) are short.",
    ],
  ];

  return (
    <div className="mx-auto max-w-3xl px-5 pt-16 animate-rise">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
        The editorial standard
      </p>
      <h1 className="mt-3 text-5xl font-extrabold sm:text-6xl">
        Short answers.
        <br />
        <span className="text-hot">Long-term trust.</span>
      </h1>

      <div className="mt-8 grid grid-cols-3 gap-3">
        <div className="glass-surface rounded-2xl p-4 text-center">
          <p className="font-display text-3xl font-extrabold text-success">{disableCount}</p>
          <p className="mt-1 text-xs text-muted-foreground">Can disable</p>
        </div>
        <div className="glass-surface rounded-2xl p-4 text-center">
          <p className="font-display text-3xl font-extrabold text-warning">{reduceCount}</p>
          <p className="mt-1 text-xs text-muted-foreground">Can reduce</p>
        </div>
        <div className="glass-surface rounded-2xl p-4 text-center">
          <p className="font-display text-3xl font-extrabold text-foreground">{unconfCount}</p>
          <p className="mt-1 text-xs text-muted-foreground">No confirmed switch</p>
        </div>
      </div>

      <div className="mt-10 space-y-3">
        {items.map(([t, d], i) => (
          <div key={t} className="spotlight-card flex gap-5 rounded-2xl p-5">
            <span className="font-display text-3xl font-extrabold text-hot">0{i + 1}</span>
            <div>
              <h2 className="text-xl font-bold">{t}</h2>
              <p className="mt-1 text-muted-foreground">{d}</p>
            </div>
          </div>
        ))}
      </div>

      <SitePageSections sections={sections} />

      <div className="mt-10 text-center">
        <a
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-hot px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg transition hover:opacity-95"
        >
          Explore all {fixes.length} fixes <ArrowRight className="size-4" />
        </a>
      </div>
    </div>
  );
}
