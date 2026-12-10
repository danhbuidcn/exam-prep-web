import Link from "next/link";
import type { Sample } from "@exam-prep/core/src/modules/sample/domain/types";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";

const TYPE_KEY = { t2: "s6.samples.typeT2", a1: "s6.samples.typeA1", g1: "s6.samples.typeG1" } as const;

export const sampleTypeLabel = (s: Sample, locale: Locale) =>
  s.kind === "writing" ? t(locale, TYPE_KEY[s.type]) : fill(t(locale, "s6.samples.part"), { n: s.part });

export function SampleTags({ sample, locale }: { sample: Sample; locale: Locale }) {
  const writing = sample.kind === "writing";
  const chip = "rounded-full px-2.5 py-0.5 text-xs font-medium";
  return (
    <span className="flex flex-wrap gap-2">
      <span
        className={cn(
          chip,
          writing ? "bg-amber-500/15 text-amber-800 dark:text-amber-300" : "bg-sky-500/15 text-sky-800 dark:text-sky-300",
        )}
      >
        {sampleTypeLabel(sample, locale)}
      </span>
      <span className={cn(chip, "bg-primary/15 text-primary-text")}>{t(locale, "s6.samples.band9")}</span>
    </span>
  );
}

export function SampleCard({ sample, locale }: { sample: Sample; locale: Locale }) {
  return (
    <Link
      href={`/ielts/samples/${sample.slug}`}
      className="flex flex-col gap-2 rounded-xl bg-card p-4 ring-1 ring-foreground/10 transition-colors hover:bg-muted"
    >
      <SampleTags sample={sample} locale={locale} />
      <b className="text-base leading-snug">{sample.title}</b>
      <span className="text-sm text-muted-foreground">{sample.keywords.join(", ")}</span>
      <span className="mt-auto pt-1 text-sm font-medium text-primary-text">{t(locale, "s6.samples.read")}</span>
    </Link>
  );
}
