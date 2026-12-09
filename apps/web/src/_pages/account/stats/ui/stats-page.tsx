import Link from "next/link";
import { Activity, BarChart3, BookA, Check, Clock, LineChart, ListChecks, PenLine, Trophy, type LucideIcon } from "lucide-react";
import { heatLevel, STATS_RANGES, type SkillCode, type StatsRange, type StatsView } from "@exam-prep/core";
import { band, Bar, BlockError, card, chip, SKILL_TONE, settle } from "@/entities/study-plan";
import { callApi, getProfile } from "@/shared/server";
import { fill } from "@/shared/lib";
import { t, toLocale, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
const SKILLS: SkillCode[] = ["r", "l", "w", "s"];
const HEAT = ["bg-muted", "bg-primary/30", "bg-primary/60", "bg-primary"];
const pct = (share: number | null) => (share == null ? "—" : `${Math.round(share * 100)}%`);

function Block({
  icon: Icon,
  title,
  children,
  className,
  testId,
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
  className?: string;
  testId?: string;
}) {
  return (
    <section className={cn(card, "min-w-0 space-y-3 p-4 md:p-5", className)} data-testid={testId}>
      <h2 className="flex items-center gap-2 font-semibold">
        <span className="inline-flex size-8 items-center justify-center rounded-[10px] bg-primary/10 text-primary-text">
          <Icon className="size-4" aria-hidden />
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

const Empty = ({ locale, text = "stats.empty" }: { locale: Locale; text?: string }) => (
  <p className="text-sm text-muted-foreground">{t(locale, text)}</p>
);

const Failed = ({ s, locale }: { s: StatsView; locale: Locale }) => (
  <div className="flex flex-wrap items-center justify-between gap-3" role="alert">
    <span className="text-sm text-muted-foreground">{t(locale, "plan.loadFailed")}</span>
    <Link
      href={`/ielts/stats?range=${s.range}`}
      className="inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold hover:bg-muted"
    >
      {t(locale, "plan.retry")}
    </Link>
  </div>
);

function ActivityBlock({ s, locale }: { s: StatsView; locale: Locale }) {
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

function BandBlock({ s, locale }: { s: StatsView; locale: Locale }) {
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

function BandChart({ s, locale }: { s: StatsView; locale: Locale }) {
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

function TypesBlock({ s, locale }: { s: StatsView; locale: Locale }) {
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

function xpLabel(s: StatsView, i: number, locale: Locale): string {
  const series = s.xp!;
  const last = i === series.buckets.length - 1;
  const { from } = series.buckets[i];
  if (series.unit === "day") return t(locale, `weekdayMini.${i}`);
  if (series.unit === "week")
    return last ? t(locale, "stats.thisWeek") : series.buckets.length > 5 && i % 4 !== 0 ? "" : `${from.slice(8, 10)}/${from.slice(5, 7)}`;
  return last ? t(locale, "stats.now") : `${from.slice(5, 7)}/${from.slice(2, 4)}`;
}

function XpBlock({ s, locale }: { s: StatsView; locale: Locale }) {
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

function WsBlock({ s, locale }: { s: StatsView; locale: Locale }) {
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

function VocabBlock({ s, locale }: { s: StatsView; locale: Locale }) {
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

function MasteryBlock({ s, locale }: { s: StatsView; locale: Locale }) {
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
                  {t(locale, `mt.${type.type}`)}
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

function RecentBlock({ s, locale }: { s: StatsView; locale: Locale }) {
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

export async function StatsPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const { range: raw } = await searchParams;
  const range: StatsRange = (STATS_RANGES as readonly string[]).includes(raw ?? "") ? (raw as StatsRange) : "month";
  const [profile, s] = await Promise.all([getProfile(), settle(callApi<StatsView>("GET", `/ielts/stats?range=${range}`))]);
  const locale = toLocale(profile.locale);
  return (
    <div className="space-y-4">
      <h1 className="sr-only">{t(locale, "stats.title")}</h1>
      <nav className="flex max-w-full gap-1 overflow-x-auto rounded-full bg-muted p-1" aria-label={t(locale, "stats.title")}>
        {STATS_RANGES.map((r) => (
          <Link
            key={r}
            href={`/ielts/stats?range=${r}`}
            aria-current={r === range ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 flex-1 items-center justify-center whitespace-nowrap rounded-full px-3 text-sm font-medium",
              r === range ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t(locale, `stats.range.${r}`)}
          </Link>
        ))}
      </nav>
      {!s ? (
        <BlockError locale={locale} href={`/ielts/stats?range=${range}`} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <ActivityBlock s={s} locale={locale} />
          <BandBlock s={s} locale={locale} />
          <BandChart s={s} locale={locale} />
          <TypesBlock s={s} locale={locale} />
          <WsBlock s={s} locale={locale} />
          <XpBlock s={s} locale={locale} />
          <VocabBlock s={s} locale={locale} />
          <MasteryBlock s={s} locale={locale} />
          <RecentBlock s={s} locale={locale} />
        </div>
      )}
    </div>
  );
}
