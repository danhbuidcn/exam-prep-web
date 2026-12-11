import Link from "next/link";
import { BarChart3, BookA, Check, PenLine } from "lucide-react";
import { type StatsView } from "@exam-prep/core";
import { band, chip } from "@/entities/study-plan";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { Block, Failed, pct } from "./stats-block";

export function VocabBlock({ s, locale }: { s: StatsView; locale: Locale }) {
  const v = s.vocab;
  if (!v)
    return (
      <Block icon={BookA} title={t(locale, "stats.vocab")} testId="stats-vocab">
        <Failed s={s} locale={locale} />
      </Block>
    );
  const tile = (label: string, value: React.ReactNode) => (
    <div className="rounded-2xl bg-muted p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-lg font-semibold">{value}</p>
    </div>
  );
  return (
    <Block icon={BookA} title={t(locale, "stats.vocab")} testId="stats-vocab">
      <div className="grid grid-cols-3 gap-2">
        {tile(t(locale, "stats.saved"), v.saved)}
        {tile(t(locale, "stats.remembered"), pct(v.remembered))}
        {tile(t(locale, "stats.due"), v.due)}
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm">
        {(["recognition", "production"] as const).map((d) => (
          <div key={d} className="rounded-2xl border p-3">
            <p className="font-medium">{t(locale, `stats.${d}`)}</p>
            <p className="text-xs text-muted-foreground">
              {fill(t(locale, "stats.cards"), { n: v.directions[d].cards })} · {pct(v.directions[d].remembered)}
            </p>
          </div>
        ))}
      </div>
      {Object.keys(v.cefr).length > 0 && (
        <p className="flex flex-wrap gap-1.5">
          {Object.entries(v.cefr)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([level, n]) => (
              <span key={level} className={cn(chip, "bg-primary/10 text-primary-text")}>
                {level} · {n}
              </span>
            ))}
        </p>
      )}
    </Block>
  );
}

export function MasteryBlock({ s, locale }: { s: StatsView; locale: Locale }) {
  return (
    <Block icon={PenLine} title={t(locale, "stats.mastery")} testId="stats-mastery">
      <p className="text-sm text-muted-foreground">{t(locale, "stats.masteryLead")}</p>
      <ul className="space-y-3">
        {s.mastery.map((m) => (
          <li key={m.group} className="space-y-1.5">
            <p className="flex flex-wrap items-baseline justify-between gap-x-2 text-sm">
              <span className="font-medium">{t(locale, `mastery.${m.group}`)}</span>
              <span className="text-xs text-muted-foreground">
                {m.reachedTarget
                  ? t(locale, "stats.masteryReached")
                  : fill(t(locale, "stats.masteryRound"), { n: m.round, a: band(m.fromBand), b: band(m.band) })}
              </span>
            </p>
            <p className="flex flex-wrap gap-1.5">
              {m.types.map((type) => (
                <span
                  key={type.type}
                  className={cn(
                    chip,
                    type.status === "done" && "bg-success/12 text-success",
                    type.status === "learning" && "border border-primary bg-primary/10 text-primary-text",
                    type.status === "locked" && "bg-muted text-muted-foreground",
                  )}
                >
                  {type.status === "done" && <Check className="size-3" aria-hidden />}
                  {t(locale, `writingTaskType.${type.type}`)}
                  {type.status === "learning" && ` ${type.passes}/2`}
                </span>
              ))}
            </p>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">{t(locale, "stats.masteryNote")}</p>
    </Block>
  );
}

export function RecentBlock({ s, locale }: { s: StatsView; locale: Locale }) {
  return (
    <Block icon={BarChart3} title={t(locale, "stats.recent")} testId="stats-recent">
      {!s.recent ? (
        <Failed s={s} locale={locale} />
      ) : s.recent.total === 0 ? (
        <p className="text-sm text-muted-foreground">{t(locale, "stats.recentEmpty")}</p>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">{fill(t(locale, "stats.recentCount"), { n: s.recent.total })}</p>
          <ul className="divide-y">
            {s.recent.items.map((h) => (
              <li key={h.id}>
                <Link
                  href={
                    h.skill === "reading" || h.skill === "listening"
                      ? `/ielts/${h.skill}/${h.test_ref}/result?attempt=${h.id}`
                      : `/ielts/exam/run/${h.id}/review`
                  }
                  className="flex min-h-11 items-center justify-between gap-3 py-2 text-sm hover:text-primary-text"
                >
                  <span className="min-w-0 truncate">{h.title ?? h.skill}</span>
                  <span className="shrink-0 tabular-nums text-muted-foreground">
                    {h.submitted_at?.slice(0, 10)} · <b className="text-foreground">{band(h.band == null ? null : Number(h.band))}</b>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/ielts/mock-tests?tab=history"
            className="inline-flex min-h-11 items-center text-sm font-medium text-primary-text hover:underline"
          >
            {t(locale, "stats.seeAll")}
          </Link>
        </>
      )}
    </Block>
  );
}
