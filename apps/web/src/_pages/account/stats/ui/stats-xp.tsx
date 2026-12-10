import { Clock, PenLine } from "lucide-react";
import { type StatsView } from "@exam-prep/core";
import { band, SKILL_TONE } from "@/entities/study-plan";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { Block, Empty, Failed } from "./stats-block";

function xpLabel(s: StatsView, i: number, locale: Locale): string {
  const series = s.xp!;
  const last = i === series.buckets.length - 1;
  const { from } = series.buckets[i];
  if (series.unit === "day") return t(locale, `weekdayMini.${i}`);
  if (series.unit === "week")
    return last ? t(locale, "stats.thisWeek") : series.buckets.length > 5 && i % 4 !== 0 ? "" : `${from.slice(8, 10)}/${from.slice(5, 7)}`;
  return last ? t(locale, "stats.now") : `${from.slice(5, 7)}/${from.slice(2, 4)}`;
}

export function XpBlock({ s, locale }: { s: StatsView; locale: Locale }) {
  const series = s.xp;
  const title = t(
    locale,
    `stats.xpPer.${series?.unit ?? (s.range === "week" ? "day" : s.range === "month" || s.range === "3m" ? "week" : "month")}`,
  );
  if (!series)
    return (
      <Block icon={Clock} title={title} testId="stats-xp">
        <Failed s={s} locale={locale} />
      </Block>
    );
  const values = series.buckets.map((b) => b.xp);
  if (values.every((v) => !v))
    return (
      <Block icon={Clock} title={title} testId="stats-xp">
        <Empty locale={locale} />
      </Block>
    );
  const top = Math.max(series.goal, ...values.map((v) => v ?? 0)) * 1.15;
  const lastFilled = values.reduce<number>((at, v, i) => (v != null ? i : at), -1);
  return (
    <Block icon={Clock} title={title} testId="stats-xp">
      <div className="relative mt-5 flex h-28 items-end gap-1.5">
        <span
          className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-warning"
          style={{ bottom: `${(series.goal / top) * 100}%` }}
          aria-hidden
        >
          <small className="absolute bottom-0.5 right-0 text-xs font-medium text-warning">
            {fill(t(locale, "stats.xpGoal"), { n: series.goal })}
          </small>
        </span>
        {series.buckets.map((b, i) => {
          const height = b.xp == null ? 3 : Math.max(2, (b.xp / top) * 100);
          return (
            <div key={b.from} className="relative flex h-full min-w-0 flex-1 items-end" title={`${b.from}: ${b.xp ?? 0} XP`}>
              {i === lastFilled && b.xp ? (
                <span
                  className="absolute inset-x-0 text-center text-[11px] font-semibold tabular-nums"
                  style={{ bottom: `calc(${height}% + 2px)` }}
                >
                  {b.xp} XP
                </span>
              ) : null}
              <span
                className={cn("block w-full rounded-t-md", b.xp == null ? "bg-muted" : "bg-primary")}
                style={{ height: `${height}%` }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex gap-1.5" aria-hidden>
        {series.buckets.map((b, i) => (
          <small key={b.from} className="min-w-0 flex-1 truncate text-center text-[11px] text-muted-foreground">
            {xpLabel(s, i, locale)}
          </small>
        ))}
      </div>
    </Block>
  );
}

export function WsBlock({ s, locale }: { s: StatsView; locale: Locale }) {
  const ws = s.ws;
  return (
    <Block icon={PenLine} title={t(locale, "stats.ws")} testId="stats-ws">
      {!ws ? (
        <Failed s={s} locale={locale} />
      ) : ws.writing.count + ws.speaking.count === 0 ? (
        <p className="text-sm text-muted-foreground">{t(locale, "stats.wsEmpty")}</p>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {(["writing", "speaking"] as const).map((k) => (
            <div key={k} className="rounded-2xl bg-muted p-3">
              <p className="text-xs text-muted-foreground">
                <b className={SKILL_TONE[k === "writing" ? "w" : "s"].text}>{t(locale, `skill.${k === "writing" ? "w" : "s"}`)}</b> ·{" "}
                {fill(t(locale, "stats.wsCount"), { n: ws[k].count })}
              </p>
              <p className="text-sm">
                {t(locale, "stats.wsAverage")}: <b className="text-lg">{band(ws[k].average)}</b>
              </p>
            </div>
          ))}
        </div>
      )}
    </Block>
  );
}
