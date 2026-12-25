import { Link } from "@tanstack/react-router";
import { Fragment, type ReactNode } from "react";
import { ArrowLeft, ArrowUpRight, ShieldCheck, Zap } from "lucide-react";
import { AppBadge } from "@/components/AppBadge";
import { appPageOf, guidePages } from "@/lib/guide-links";
import { emptyFilters } from "@/lib/fixes";
import type { GuideBlock, GuideText } from "@/lib/guides";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
/** 2026-12-25 as "25 December 2026", without the reader's time zone getting in the way. */
const longDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[(m ?? 1) - 1]} ${y}`;
};

const linkCls = "font-medium text-primary underline underline-offset-4 hover:no-underline";

/** Text with **menu labels** and [links](/fix/page#anchor). Internal links only; sources have their own list. */
export function InlineText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
        if (part.startsWith("**"))
          return (
            <strong key={i} className="font-semibold text-foreground">
              {part.slice(2, -2)}
            </strong>
          );
        const link = /^\[([^\]]+)\]\(\/(fix|apps)\/([a-z0-9-]+)(?:#([a-z0-9-]+))?\)$/.exec(part);
        if (!link) return <Fragment key={i}>{part}</Fragment>;
        const [, label, section, slug = "", hash] = link;
        return section === "apps" ? (
          <Link key={i} to="/apps/$app" params={{ app: slug }} className={linkCls}>
            {label}
          </Link>
        ) : (
          <Link
            key={i}
            to="/fix/$slug"
            params={{ slug }}
            search={emptyFilters}
            {...(hash ? { hash } : {})}
            className={linkCls}
          >
            {label}
          </Link>
        );
      })}
    </>
  );
}

export function GuideTop({
  app,
  here,
  badges,
  note,
}: {
  app: string;
  here: string;
  badges?: ReactNode;
  note?: string;
}) {
  const hub = appPageOf(app);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card/70 px-4 text-xs font-medium text-muted-foreground transition hover:border-primary/50 hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          All fixes
        </Link>
        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground"
        >
          <Link to="/" className="py-3 hover:text-foreground">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          {hub && hub.title !== here ? (
            <Link to="/apps/$app" params={{ app: hub.slug }} className="py-3 hover:text-foreground">
              {app}
            </Link>
          ) : (
            <Link
              to="/"
              search={{ ...emptyFilters, app }}
              rel="nofollow"
              className="py-3 hover:text-foreground"
            >
              {app}
            </Link>
          )}
          <span aria-hidden="true">/</span>
          <span
            className="max-w-[150px] truncate text-foreground sm:max-w-[240px]"
            aria-current="page"
          >
            {here}
          </span>
        </nav>
      </div>
      <div className="mt-7 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
        <AppBadge app={app} size="lg" />
        {badges}
        <span>
          <strong className="text-foreground">{app}</strong>
          {note ? ` · ${note}` : ""}
        </span>
      </div>
    </>
  );
}

export function GuideIntro({ page, stepsRead }: { page: GuideText; stepsRead: string }) {
  return (
    <>
      <h1 className="mt-4 break-words text-3xl font-extrabold leading-tight sm:text-5xl">
        {page.title}
      </h1>
      <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{page.lead}</p>
      <section
        className="glass-surface mt-6 rounded-2xl border-l-4 border-l-primary p-5"
        aria-label="Short answer"
      >
        <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
          <Zap className="size-3.5" /> Short answer
        </h2>
        <p data-aeo-answer="true" className="mt-2 leading-relaxed">
          {page.answer}
        </p>
      </section>
      <p className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
        <span>From the official help, read {longDate(stepsRead)}. Not tested on a device.</span>
      </p>
    </>
  );
}

function Body({ blocks }: { blocks: GuideBlock[] }) {
  return (
    <>
      {blocks.map((b, i) =>
        "text" in b ? (
          <p key={i} className="mt-3 leading-relaxed text-muted-foreground">
            <InlineText text={b.text} />
          </p>
        ) : (
          <ul
            key={i}
            className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground marker:text-primary"
          >
            {b.list.map((item) => (
              <li key={item}>
                <InlineText text={item} />
              </li>
            ))}
          </ul>
        ),
      )}
    </>
  );
}

export function GuideSections({ sections }: { sections: GuideText["sections"] }) {
  return (
    <>
      {sections.map((s) => (
        <section key={s.heading} className="mt-10">
          <h2 className="text-xl font-bold sm:text-2xl">{s.heading}</h2>
          <Body blocks={s.body} />
        </section>
      ))}
    </>
  );
}

export function GuideTable({ table }: { table: GuideText["table"] }) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold sm:text-2xl">{table.caption}</h2>
      <div
        className="glass-surface mt-4 overflow-x-auto rounded-2xl"
        tabIndex={0}
        role="region"
        aria-label={table.caption}
      >
        <table className="w-full min-w-[17rem] text-sm">
          <thead>
            <tr className="text-left text-muted-foreground">
              {table.head.map((h, i) => (
                <th key={i} scope="col" className="p-3 align-top sm:p-3.5">
                  {h || <span className="sr-only">Question</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr key={row.join("|")} className="border-t border-border">
                {row.map((cell, i) =>
                  i === 0 ? (
                    <th
                      key={i}
                      scope="row"
                      className="p-3 text-left align-top font-medium sm:p-3.5"
                    >
                      <InlineText text={cell} />
                    </th>
                  ) : (
                    <td key={i} className="p-3 align-top text-muted-foreground sm:p-3.5">
                      <InlineText text={cell} />
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function GuideSources({ page }: { page: GuideText }) {
  return (
    <section className="glass-surface mt-10 rounded-2xl p-5">
      <h2 className="text-lg font-bold">Written from these pages</h2>
      <ul className="mt-2">
        {page.sources.map((s) => (
          <li key={s.url}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 py-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              <span>
                {s.label}
                {s.read !== page.read && (
                  <span className="text-muted-foreground"> (read {longDate(s.read)})</span>
                )}
              </span>
              <ArrowUpRight className="size-3.5 shrink-0" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Links to other fix pages, by page address. */
export function GuideLinks({
  heading,
  slugs,
  appPage,
}: {
  heading: string;
  slugs: string[];
  appPage?: { slug: string; app: string; title: string } | undefined;
}) {
  const pages = slugs.flatMap((s) => guidePages.find((p) => p.slug === s) ?? []);
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-xl font-bold">{heading}</h2>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {pages.map((p) => (
          <li key={p.slug}>
            <Link
              to="/fix/$slug"
              params={{ slug: p.slug }}
              search={emptyFilters}
              className="spotlight-card flex h-full items-center gap-3 rounded-2xl p-4 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <AppBadge app={p.app} />
              <span className="min-w-0 font-semibold">{p.title}</span>
            </Link>
          </li>
        ))}
        {appPage && (
          <li>
            <Link
              to="/apps/$app"
              params={{ app: appPage.slug }}
              className="spotlight-card flex h-full items-center gap-3 rounded-2xl p-4 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <AppBadge app={appPage.app} />
              <span className="min-w-0 font-semibold">{appPage.title}</span>
            </Link>
          </li>
        )}
      </ul>
    </section>
  );
}
