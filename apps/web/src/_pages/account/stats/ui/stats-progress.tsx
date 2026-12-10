import { Activity, LineChart, ListChecks, Trophy } from "lucide-react";
import { heatLevel, type StatsView } from "@exam-prep/core";
import { band, Bar, SKILL_TONE } from "@/entities/study-plan";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { Block, Empty, Failed, HEAT, SKILLS, pct } from "./stats-block";

export function ActivityBlock({ s, locale }: { s: StatsView; locale: Locale }) {
  const weeks = Array.from({ length: s.activity.heatmap.length / 7 }, (_, w) => s.activity.heatmap.slice(w * 7, w * 7 + 7));
  return (
    <Block icon={Activity} title={t(locale, "stats.activity")} testId="stats-activity">
      <p className="text-2xl font-semibold">{fill(t(locale, "stats.daysStudied"), { n: s.activity.daysStudied })}</p>
      <ol className="flex gap-2">
        {s.activity.thisWeek.map((d, i) => (
          <li key={d.day} className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
            <span
              className={cn("size-3 rounded-full", d.count > 0 ? "bg-primary" : "bg-muted", d.day === s.today && "ring-2 ring-primary/40")}
              aria-hidden
            />
            {t(locale, `weekdayMini.${i}`)}
          </li>
        ))}
      </ol>
      <div>
        <p className="mb-1 text-xs text-muted-foreground">{t(locale, "stats.heat")}</p>
        <div className="flex gap-[3px]" role="img" aria-label={t(locale, "stats.heat")}>
          {weeks.map((week) => (
            <div key={week[0].day} className="grid flex-1 grid-rows-7 gap-[3px]">
              {week.map((d) => (
                <span
                  key={d.day}
                  title={`${d.day}: ${d.count}`}
                  className={cn("aspect-square w-full max-w-4 rounded-[3px]", HEAT[heatLevel(d.count)])}
                />
              ))}
            </div>
          ))}
        </div>
        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          {t(locale, "stats.heatLegend")}
          {HEAT.map((c) => (
            <span key={c} className={cn("size-2.5 rounded-[2px]", c)} aria-hidden />
          ))}
        </p>
      </div>
    </Block>
  );
}

export function BandBlock({ s, locale }: { s: StatsView; locale: Locale }) {
  const gap = Math.max(0, s.bands.target - s.bands.overall);
  return (
    <Block icon={Trophy} title={t(locale, s.bands.estimated ? "stats.selfBand" : "stats.currentBand")} testId="stats-band">
      <p className="flex items-baseline gap-2">
        <span className="text-3xl font-semibold">{band(s.bands.overall)}</span>
        <span className="text-sm text-muted-foreground">→ {band(s.bands.target)}</span>
      </p>
      <p className="text-sm font-medium">
        {gap > 0 ? fill(t(locale, "stats.toTarget"), { n: gap.toFixed(1) }) : t(locale, "stats.targetReached")}
      </p>
      <ul className="space-y-2">
        {SKILLS.map((k) => (
          <li key={k} className="grid grid-cols-[4.5rem_minmax(0,1fr)_3.5rem] items-center gap-2 text-sm">
            <span className={SKILL_TONE[k].text}>{t(locale, `skill.${k}`)}</span>
            <Bar value={(s.bands[k].band / Math.max(s.bands.targets[k], 1)) * 100} className={SKILL_TONE[k].dot} />
            <span className="text-right tabular-nums">
              {band(s.bands[k].band)}/{band(s.bands.targets[k])}
            </span>
          </li>
        ))}
      </ul>
    </Block>
  );
}

export function BandChart({ s, locale }: { s: StatsView; locale: Locale }) {
  const points = s.bandHistory;
  const wide = "md:col-span-2 xl:col-span-3";
  if (!points)
    return (
      <Block icon={LineChart} title={t(locale, "stats.bandOverTime")} className={wide} testId="stats-band-chart">
        <Failed s={s} locale={locale} />
      </Block>
    );
  if (!points.length)
    return (
      <Block icon={LineChart} title={t(locale, "stats.bandOverTime")} className={wide} testId="stats-band-chart">
        <Empty locale={locale} text="stats.bandChartEmpty" />
      </Block>
    );
  const W = 320;
  const H = 140;
  const min = 0;
  const max = 9;
  const y = (b: number) => H - 10 - ((b - min) / (max - min)) * (H - 20);
  const x = (i: number) => (points.length === 1 ? W / 2 : 10 + (i / (points.length - 1)) * (W - 20));
  const series = SKILLS.map((k) => ({ k, pts: points.map((p, i) => ({ p, i })).filter(({ p }) => p.skill === k) })).filter(
    (sr) => sr.pts.length,
  );
  return (
    <Block icon={LineChart} title={t(locale, "stats.bandOverTime")} className={wide} testId="stats-band-chart">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={t(locale, "stats.bandOverTime")}>
        {[3, 5, 7, 9].map((b) => (
          <g key={b}>
            <line x1={0} x2={W} y1={y(b)} y2={y(b)} className="stroke-border" strokeWidth={1} />
            <text x={0} y={y(b) - 2} className="fill-muted-foreground text-[8px]">
              {b}
            </text>
          </g>
        ))}
        <line
          x1={0}
          x2={W}
          y1={y(s.bands.target)}
          y2={y(s.bands.target)}
          className="stroke-primary"
          strokeWidth={1.5}
          strokeDasharray="4 3"
        />
        {series.map(({ k, pts }) => (
          <g key={k} className={SKILL_TONE[k].text}>
            <polyline points={pts.map(({ p, i }) => `${x(i)},${y(p.band)}`).join(" ")} fill="none" stroke="currentColor" strokeWidth={2} />
            {pts.map(({ p, i }) => (
              <circle key={p.attemptId} cx={x(i)} cy={y(p.band)} r={3} fill="currentColor">
                <title>{`${t(locale, `skill.${k}`)} ${band(p.band)} · ${p.at.slice(0, 10)}`}</title>
              </circle>
            ))}
          </g>
        ))}
      </svg>
      <p className="flex flex-wrap gap-3 text-xs">
        {series.map(({ k }) => (
          <span key={k} className={cn("flex items-center gap-1", SKILL_TONE[k].text)}>
            <span className={cn("size-2 rounded-full", SKILL_TONE[k].dot)} aria-hidden />
            {t(locale, `skill.${k}`)}
          </span>
        ))}
        <span className="flex items-center gap-1 text-primary-text">— — {t(locale, "stats.target")}</span>
      </p>
    </Block>
  );
}

export function TypesBlock({ s, locale }: { s: StatsView; locale: Locale }) {
  return (
    <Block icon={ListChecks} title={t(locale, "stats.types")} testId="stats-types">
      {!s.types ? (
        <Failed s={s} locale={locale} />
      ) : s.types.length === 0 ? (
        <Empty locale={locale} />
      ) : (
        <ul className="space-y-2">
          {s.types.map((type) => (
            <li key={`${type.skill}:${type.type}`} className={cn("space-y-1 text-sm", type.questions < 5 && "opacity-50")}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                <span className="font-medium">
                  <span className={SKILL_TONE[type.skill === "listening" ? "l" : "r"].text}>
                    {t(locale, `skill.${type.skill === "listening" ? "l" : "r"}`)}
                  </span>{" "}
                  · {type.type.replaceAll("_", " ")}
                </span>
                <span className="text-xs text-muted-foreground">
                  {type.questions < 5 && `${t(locale, "stats.fewData")} · `}
                  {fill(t(locale, "stats.typeQuestions"), { n: type.questions })} ·{" "}
                  {fill(t(locale, "stats.typeSeconds"), { n: type.secondsPerQuestion })} ·{" "}
                  <b className="text-foreground">{pct(type.share)}</b>
                </span>
              </div>
              <Bar value={type.share * 100} />
            </li>
          ))}
        </ul>
      )}
    </Block>
  );
}
