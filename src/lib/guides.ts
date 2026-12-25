import { z } from "zod";
import rawAppPages from "@/data/app-pages.json";
import rawGuides from "@/data/guides.json";
import { fixes, type Fix } from "@/lib/fixes";

/**
 * The text of the fix pages (src/data/guides.json) and app pages (src/data/app-pages.json).
 * The steps themselves stay in src/data/fixes.json: a guide only names the fixes it shows.
 * Inline marks: **menu label** and [text](/fix/page#anchor).
 */
const text = z.string().trim().min(1);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const slug = text.regex(/^[a-z0-9-]+$/);
const block = z.union([
  z.object({ text }).strict(),
  z.object({ list: z.array(text).min(1) }).strict(),
]);
const pageShape = {
  slug,
  app: text,
  title: text.max(70),
  description: text.min(50).max(175),
  lead: text,
  answer: text,
  sections: z.array(z.object({ heading: text, body: z.array(block).min(1) })).min(1),
  table: z.object({
    caption: text,
    head: z.array(z.string()).min(2),
    rows: z.array(z.array(text)).min(2),
  }),
  sources: z
    .array(z.object({ label: text, url: z.string().url().startsWith("https://"), read: day }))
    .min(1),
  read: day,
  related: z.array(slug),
};
export const guideSchema = z.object({
  ...pageShape,
  variants: z.array(z.object({ fix: slug, id: slug, label: text, more: text.optional() })).min(1),
});
export const appPageSchema = z.object(pageShape);

export type GuideBlock = { text: string } | { list: string[] };
export type GuideText = z.infer<typeof appPageSchema>;
export type Guide = z.infer<typeof guideSchema>;
export type GuideVariant = { id: string; label: string; more?: string | undefined; fix: Fix };

export const guides: Guide[] = z.array(guideSchema).parse(rawGuides);
export const appGuides: GuideText[] = z.array(appPageSchema).parse(rawAppPages);

const fixBySlug = new Map(fixes.map((f) => [f.slug, f]));

export function variantsOf(guide: Guide): GuideVariant[] {
  return guide.variants.map((v) => {
    const fix = fixBySlug.get(v.fix);
    if (!fix) throw new Error(`Guide ${guide.slug} names an unknown fix: ${v.fix}`);
    return { id: v.id, label: v.label, more: v.more, fix };
  });
}

/** Everything one fix page shows, or null for an unknown address. */
export function findGuide(pageSlug: string) {
  const guide = guides.find((g) => g.slug === pageSlug);
  return guide ? { guide, variants: variantsOf(guide) } : null;
}

export const findAppGuide = (pageSlug: string) =>
  appGuides.find((g) => g.slug === pageSlug) ?? null;

/** Text without the inline marks, for structured data and the Markdown export. */
export const plain = (s: string) =>
  s.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
