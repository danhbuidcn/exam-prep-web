import Link from "next/link";
import type { SessionStep } from "@/features/vocabulary";
import { RoadFinish } from "@/entities/learning-road";
import { t, type Locale } from "@exam-prep/i18n";
import { fill } from "@/shared/lib";

export function ReviewSummary({
  steps,
  firstTry,
  answered,
  xp,
  locale,
  roadNode,
}: {
  steps: SessionStep[];
  firstTry: Map<string, boolean>;
  answered: number;
  xp: number | null;
  locale: Locale;
  roadNode: string | null;
}) {
  const tr = (key: string) => t(locale, key);
  const learned = new Set(steps.filter((s) => s.isNew).map((s) => s.userWordId)).size;
  const reviewed = new Set(steps.filter((s) => !s.isNew).map((s) => s.userWordId)).size;
  const tries = [...firstTry.values()];
  const accuracy = tries.length ? Math.round((tries.filter(Boolean).length / tries.length) * 100) : 0;
  const stats: [string | number, string][] = [
    [learned, "vocab.s.statNew"],
    [reviewed, "vocab.s.statReviewed"],
    [`${accuracy}%`, "vocab.s.statAccuracy"],
  ];
  return (
    <section className="flex flex-col gap-4 rounded-[20px] border bg-card px-4 py-7 text-center sm:px-6">
      <h2 className="text-[22px] font-bold">{tr("vocab.s.done")}</h2>
      <p>{fill(tr("vocab.s.summary"), { r: reviewed, n: learned })}</p>
      {answered > 0 && <p className="text-[22px] font-bold text-primary-text">{fill(tr("vocab.s.xp"), { n: xp ?? 25 })}</p>}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {stats.map(([value, key]) => (
          <div key={key} className="flex flex-col items-center rounded-xl bg-secondary p-3">
            <b className="text-lg tabular-nums sm:text-[22px]">{value}</b>
            <span className="text-xs text-muted-foreground">{tr(key)}</span>
          </div>
        ))}
      </div>
      {roadNode ? (
        <RoadFinish node={roadNode} locale={locale} title={tr("vocab.title")} className="border-t pt-4" />
      ) : (
        <div className="flex flex-wrap justify-center gap-2">
          <Link
            href="/ielts/vocab"
            className="inline-flex h-12 items-center rounded-2xl border border-input bg-card px-5 text-sm font-medium hover:bg-muted"
          >
            {tr("vocab.s.home")}
          </Link>
          <Link
            href="/ielts/vocab/review?kind=review"
            prefetch={false}
            className="inline-flex h-12 items-center rounded-2xl bg-primary px-5 text-sm font-bold text-primary-foreground"
          >
            {tr("vocab.s.redo")}
          </Link>
        </div>
      )}
    </section>
  );
}
