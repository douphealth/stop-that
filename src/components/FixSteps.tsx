import { Fragment, useState } from "react";
import { Bookmark, CheckCircle2, Copy, RotateCcw, VolumeX } from "lucide-react";
import { InlineText } from "@/components/GuideParts";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { GuideVariant } from "@/lib/guides";

function FormattedStep({ text }: { text: string }) {
  const parts = text.split("→");
  if (parts.length < 2) return <>{text}</>;
  return (
    <>
      {parts.map((part, idx) => {
        const trimmed = part.trim();
        let content: React.ReactNode = trimmed;
        if (idx === 0) {
          const m = trimmed.match(/^(Open|Go to|Tap|Select|In|Choose|Click)\s+(.+)$/i);
          if (m) {
            content = (
              <>
                {m[1]} <span className="path-chip">{m[2]}</span>
              </>
            );
          }
        } else if (idx === parts.length - 1) {
          const dotIdx = trimmed.indexOf(".");
          if (dotIdx > 0 && dotIdx < 48) {
            content = (
              <>
                <span className="path-chip">{trimmed.slice(0, dotIdx)}</span>
                {trimmed.slice(dotIdx)}
              </>
            );
          } else if (trimmed.length <= 42) {
            content = <span className="path-chip">{trimmed}</span>;
          }
        } else if (trimmed.length <= 42) {
          content = <span className="path-chip">{trimmed}</span>;
        }
        return (
          <Fragment key={idx}>
            {idx > 0 && <span className="mx-1 font-bold text-primary">→</span>}
            {content}
          </Fragment>
        );
      })}
    </>
  );
}

type Props = {
  variant: GuideVariant;
  /** Heading of the card: the device, or "Instructions" when the page has only one set of steps. */
  heading: string;
  silenced: boolean;
  saved: boolean;
  onSilence: () => void;
  onAllDone: () => void;
  onSave: () => void;
};

/** The steps for one device. Its id is the anchor that old addresses lead to. */
export function FixSteps({
  variant: { id, fix, more },
  heading,
  silenced,
  saved,
  onSilence,
  onAllDone,
  onSave,
}: Props) {
  const [done, setDone] = useState<number[]>([]);
  const [copyState, setCopyState] = useState("");
  const pct = Math.round((done.length / fix.steps.length) * 100);
  const extra = more ?? fix.important;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(
        `${fix.title}\n\n${fix.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\nSource: ${fix.source.url}`,
      );
      setCopyState("Copied instructions");
    } catch {
      setCopyState("Copy unavailable. Select the instructions to copy them.");
    }
  };

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="glass-surface mt-6 scroll-mt-24 rounded-3xl p-5 sm:p-7"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id={`${id}-title`} className="text-2xl font-bold">
            {heading}
          </h2>
          <StatusBadge status={fix.status} />
          <span className="font-mono text-xs text-muted-foreground">{fix.estimatedTime}</span>
        </div>
        <span
          className="rounded-full bg-primary/15 px-3 py-1 font-mono text-xs font-semibold text-primary"
          aria-live="polite"
        >
          {done.length === fix.steps.length
            ? "All steps checked"
            : `${done.length} of ${fix.steps.length} checked`}
        </span>
      </div>

      <div
        className="mb-6 h-2 w-full overflow-hidden rounded-full bg-black/25"
        role="progressbar"
        aria-label={`Steps checked: ${heading}`}
        aria-valuemin={0}
        aria-valuenow={done.length}
        aria-valuemax={fix.steps.length}
      >
        <div
          className="h-full rounded-full bg-hot transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <ol className="space-y-3">
        {fix.steps.map((step, i) => {
          const checked = done.includes(i);
          return (
            <li
              key={i}
              className={`flex items-start gap-4 rounded-2xl border p-4 transition ${
                checked
                  ? "border-success/35 bg-success/10"
                  : "border-border bg-secondary/40 hover:border-primary/45"
              }`}
            >
              <Checkbox
                id={`${id}-step-${i}`}
                checked={checked}
                onCheckedChange={(on) => {
                  const next =
                    on === true ? [...done.filter((n) => n !== i), i] : done.filter((n) => n !== i);
                  setDone(next);
                  if (next.length === fix.steps.length) onAllDone();
                }}
                className="mt-1 size-5"
              />
              <label
                htmlFor={`${id}-step-${i}`}
                className={`min-w-0 flex-1 cursor-pointer leading-relaxed ${checked ? "text-muted-foreground line-through" : "text-foreground"}`}
              >
                <span className="mr-2 font-mono font-semibold text-primary">{i + 1}.</span>
                <FormattedStep text={step} />
              </label>
            </li>
          );
        })}
      </ol>

      {extra && (
        <p className="mt-5 leading-relaxed text-muted-foreground">
          <InlineText text={extra} />
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-2 border-t border-border pt-5">
        <Button
          variant={silenced ? "secondary" : "default"}
          onClick={onSilence}
          aria-pressed={silenced}
          className="min-h-11 rounded-full"
        >
          {silenced ? <CheckCircle2 className="text-success" /> : <VolumeX />}
          {silenced ? "Silenced" : "Mark as silenced"}
        </Button>
        <Button variant="outline" onClick={copy} className="min-h-11 rounded-full">
          <Copy />
          Copy steps
        </Button>
        <Button
          variant="outline"
          onClick={onSave}
          aria-pressed={saved}
          className="min-h-11 rounded-full"
        >
          <Bookmark className={saved ? "fill-primary text-primary" : ""} />
          {saved ? "Saved" : "Save"}
        </Button>
        {done.length > 0 && (
          <Button variant="ghost" onClick={() => setDone([])} className="min-h-11 rounded-full">
            <RotateCcw />
            Reset checklist
          </Button>
        )}
      </div>
      <p className="mt-2 text-xs text-muted-foreground" role="status">
        {copyState}
      </p>
    </section>
  );
}
