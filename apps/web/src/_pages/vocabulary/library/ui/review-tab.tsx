import Link from "next/link";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { OverviewWithAi } from "@/features/vocabulary";

export function ReviewTab({ overview, locale }: { overview: OverviewWithAi; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const max = Math.max(1, ...overview.upcoming);
  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-3 rounded-[20px] border bg-card px-4 py-5 sm:px-6" data-testid="review-card">
        <h2 className="text-lg font-bold">
          {overview.due ? fill(tr("wordGroups.review.due"), { n: overview.due }) : tr("wordGroups.review.title")}
        </h2>
        {overview.due > 0 ? (
          <>
            <p className="text-muted-foreground">
              {fill(tr("wordGroups.review.split"), { r: overview.recognition, p: overview.production })}
            </p>
            <div>
              <Link
                href="/ielts/vocab/review?kind=review"
                className="inline-flex h-12 items-center rounded-2xl bg-primary px-6 text-sm font-bold text-primary-foreground hover:bg-primary/85"
              >
                {tr("wordGroups.startReview")}
              </Link>
            </div>
          </>
        ) : (
          <p className="text-muted-foreground">{tr("wordGroups.review.none")}</p>
        )}
        <p className="text-sm text-muted-foreground">{tr("wordGroups.review.how")}</p>
      </section>
      <section className="flex flex-col gap-3 rounded-[20px] border bg-card px-4 py-4 sm:px-6">
        <h3 className="text-sm font-bold">{tr("wordGroups.review.schedule")}</h3>
        <ul className="flex items-end gap-2">
          {overview.upcoming.map((n, i) => (
            <li key={i} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-xs tabular-nums text-muted-foreground">{n}</span>
              <span className="w-full rounded bg-primary/70" style={{ height: `${8 + (n / max) * 64}px` }} />
              <span className="text-xs text-muted-foreground">
                {i === 0 ? tr("wordGroups.day.0") : fill(tr("wordGroups.day.n"), { n: i })}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
