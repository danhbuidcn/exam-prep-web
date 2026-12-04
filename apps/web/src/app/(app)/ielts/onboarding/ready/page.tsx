import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PlanView, RoadDays } from "@exam-prep/core";
import { band, BlockError, btnOutline, btnPrimary, card, chip, settle } from "@/components/plan/shared";
import { callApi, getProfile } from "@/lib/api";
import { fill } from "@/lib/format";
import { t, toLocale, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const SHOWN_WEEKS = 8;

/** Journey curve from "Now" to the target with one dot per milestone (a journey, not a prediction). */
function JourneyCurve({ view, locale }: { view: PlanView; locale: Locale }) {
  const W = 320;
  const H = 120;
  const low = Math.min(view.predicted, ...view.milestones.map((m) => m.target)) - 0.5;
  const high = Math.max(view.target, view.predicted) + 0.5;
  const x = (week: number) => 16 + ((week - 1) / Math.max(1, view.totalWeeks - 1)) * (W - 32);
  const y = (b: number) => H - 16 - ((b - low) / (high - low)) * (H - 32);
  const points = [{ week: 1, target: view.predicted }, ...view.milestones.map((m) => ({ week: m.endWeek, target: m.target }))];
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(p.week)},${y(p.target)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto h-auto w-full max-w-[480px]" role="img" aria-label={t(locale, "ready.journey")}>
      <path d={path} fill="none" className="stroke-primary" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x(1)} cy={y(view.predicted)} r={5} className="fill-card stroke-primary" strokeWidth={2} />
      <text x={x(1)} y={y(view.predicted) + 16} className="fill-muted-foreground text-[9px]">
        {t(locale, "ready.now")} {band(view.predicted)}
      </text>
      {view.milestones.map((m) => (
        <g key={m.index}>
          <circle cx={x(m.endWeek)} cy={y(m.target)} r={5} className="fill-primary" />
          <text x={x(m.endWeek)} y={y(m.target) - 9} textAnchor="middle" className="fill-foreground text-[9px] font-semibold">
            {band(m.target)}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default async function PlanReadyPage() {
  const [profile, view, road] = await Promise.all([getProfile(), settle(callApi<PlanView>("GET", "/ielts/plan")), settle(callApi<RoadDays>("GET", "/ielts/road/days"))]);
  const locale = toLocale(profile.locale);
  if (!view) return <BlockError locale={locale} href="/ielts/onboarding/ready" />;
  const daily = [...new Set(view.today.required.concat(view.today.optional).map((i) => i.kind))].slice(0, 4).map((k) => fill(t(locale, `kind.${k}`), { skill: "" }).replace(/ · $/, ""));
  return (
    <div className="mx-auto max-w-3xl space-y-4" data-testid="plan-ready">
      <h1 className="text-2xl font-semibold">
        {view.name ? fill(t(locale, "ready.title"), { b: band(view.target), name: view.name }) : fill(t(locale, "ready.titleAnon"), { b: band(view.target) })}
      </h1>
      <section className={cn(card, "space-y-3 p-4 md:p-6")}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">{t(locale, "ready.journey")}</h2>
          <span className={cn(chip, view.feasibility.label === "feasible" ? "bg-success/12 text-success" : "bg-warning/12 text-warning")}>{t(locale, `feas.${view.feasibility.label}`)}</span>
        </div>
        <JourneyCurve view={view} locale={locale} />
        <p className="text-sm">
          {fill(t(locale, "plan.feasHours"), { a: view.feasibility.hoursNeeded.min, b: view.feasibility.hoursNeeded.max, c: view.feasibility.hoursAvailable, m: view.minutesPerDay })}
        </p>
        <p className="text-xs text-muted-foreground">{t(locale, "ready.note")}</p>
      </section>
      <section className={cn(card, "space-y-3 p-4 md:p-6")}>
        <h2 className="text-lg font-semibold">{t(locale, "ready.weeks")}</h2>
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {road
            ? road.weeks.slice(0, SHOWN_WEEKS).map((w) => (
                // What each week of the road actually teaches: its unit and first lesson.
                <li key={w.week} className="rounded-2xl border p-3 text-xs">
                  <p className="text-sm font-semibold">{fill(t(locale, "plan.weekCard"), { n: w.week })}</p>
                  <p className="text-muted-foreground">{fill(t(locale, "road.unitRow"), { n: w.unit, topic: locale === "vi" ? w.topicVi : w.topic })}</p>
                  {w.days[0] && <p className="mt-1 line-clamp-2 text-primary-text">{w.days[0].title}</p>}
                </li>
              ))
            : view.weeks.slice(0, SHOWN_WEEKS).map((w) => (
                <li key={w.week} className="rounded-2xl border p-3 text-xs">
                  <p className="text-sm font-semibold">{fill(t(locale, "plan.weekCard"), { n: w.week })}</p>
                  <p className="text-muted-foreground">{t(locale, `tier.${w.tier}`)}</p>
                </li>
              ))}
          {(road?.weeks.length ?? view.weeks.length) > SHOWN_WEEKS && (
            <li>
              <Link href="/ielts/plan/week" className="flex h-full min-h-16 items-center justify-center rounded-2xl border border-dashed p-3 text-sm font-medium text-primary-text hover:bg-muted">
                {fill(t(locale, "ready.more"), { n: (road?.weeks.length ?? view.weeks.length) - SHOWN_WEEKS })}
              </Link>
            </li>
          )}
        </ol>
        {daily.length > 0 && <p className="text-sm text-muted-foreground">{fill(t(locale, "ready.daily"), { list: daily.join(" · ") })}</p>}
      </section>
      {/* Phone: the main action full width on top, "Skip" under it; wider screens: one row, right-aligned. */}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Link href="/ielts/plan" className={cn(btnOutline, "justify-center")}>
          {t(locale, "ready.skip")}
        </Link>
        <Link href="/ielts/diagnostic" className={cn(btnPrimary, "justify-center")}>
          {t(locale, "ready.find")}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
