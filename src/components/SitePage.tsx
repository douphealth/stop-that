import { Fragment } from "react";

/** Heading, then paragraphs; a list is an array of lines. [text](/address) is a link. */
export type SiteSection = [heading: string, ...body: (string | string[])[]];

/** Pages without ads: plain links, so that every step is a fresh document. */
function Text({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[[^\]]+\]\([^)]+\))/).map((part, i) => {
        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
        if (!link) return <Fragment key={i}>{part}</Fragment>;
        const outside = link[2]?.startsWith("https://");
        return (
          <a
            key={i}
            href={link[2]}
            {...(outside ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="font-medium text-primary underline underline-offset-4 hover:no-underline"
          >
            {link[1]}
          </a>
        );
      })}
    </>
  );
}

export function SitePageSections({ sections }: { sections: SiteSection[] }) {
  return (
    <>
      {sections.map(([heading, ...body]) => (
        <section key={heading} className="mt-10">
          <h2 className="text-xl font-bold sm:text-2xl">{heading}</h2>
          {body.map((b, i) =>
            typeof b === "string" ? (
              <p key={i} className="mt-3 leading-relaxed text-muted-foreground">
                <Text text={b} />
              </p>
            ) : (
              <ul
                key={i}
                className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground marker:text-primary"
              >
                {b.map((item) => (
                  <li key={item}>
                    <Text text={item} />
                  </li>
                ))}
              </ul>
            ),
          )}
        </section>
      ))}
    </>
  );
}

export function SitePage({
  title,
  lead,
  sections,
}: {
  title: string;
  lead: string;
  sections: SiteSection[];
}) {
  return (
    <div className="mx-auto max-w-3xl px-5 pt-16">
      <h1 className="text-4xl font-extrabold sm:text-5xl">{title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{lead}</p>
      <SitePageSections sections={sections} />
    </div>
  );
}
