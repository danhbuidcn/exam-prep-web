import Link from "next/link";
import { AlertTriangle, ChevronDown, MapPin } from "lucide-react";
import type { PlanView, Tier } from "@exam-prep/core";
import { band, Bar, BlockError, card, chip, kindIcon, SKILL_TONE, settle, taskHref, taskTitle } from "@/components/plan/shared";
import { TodayPlanBlock } from "@/components/plan/today-plan";
import { UpdatePlanButton } from "@/components/plan/update-plan-button";
import { callApi, getProfile } from "@/lib/api";
import { fill } from "@/lib/format";
import { t, toLocale, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const TIERS: Tier[] = ["pre", "foundation", "format", "precision"];
const WEEKDAYS = { vi: ["T2", "T3", "T4", "T5", "T6", "T7", "CN"], en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] };

const shortDate = (day: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));

function Banner({ view, locale }: { view: PlanView; locale: Locale }) {
  return (
    <section className={cn(card, "space-y-3 p-4 md:p-6")} data-testid="plan-banner">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold">{fill(t(locale, "plan.weeksToTarget"), { n: view.weeksLeft, b: band(view.target) })}</h1>
          <p className="text-sm text-muted-foreground">
            {band(view.predicted)} → {band(view.target)}
            {view.estimated && ` (${t(locale, "plan.estimated")})`}
            {view.examDate && ` · ${fill(t(locale, "plan.examOn"), { date: shortDate(view.examDate, locale) })}`}
          </p>
        </div>
        <UpdatePlanButton locale={locale} />
      </div>
      <div className="space-y-1.5">
        <p className="text-sm font-medium">
          {fill(t(locale, "plan.milestoneLine"), { m: view.milestone.index, b: band(view.milestone.target), w: view.weekIndex, n: view.totalWeeks })}
        </p>
        <Bar value={view.milestoneProgress} />
      </div>
      {view.extensions >= 2 && (
        <p className="flex items-start gap-2 rounded-xl bg-warning/15 p-3 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
          {t(locale, "plan.extendTwice")}
        </p>
      )}
      {view.pastExam && (
        <p className="flex items-start gap-2 rounded-xl bg-warning/15 p-3 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
          {t(locale, "plan.pastExam")}
        </p>
      )}
    </section>
  );
}

function WeekStrip({ view, locale }: { view: PlanView; locale: Locale }) {
  return (
    <section className="space-y-2" aria-label={t(locale, "plan.thisWeek")}>
      <h2 className="text-sm font-semibold text-muted-foreground">{t(locale, "plan.thisWeek")}</h2>
      <ol className="grid grid-cols-7 gap-1.5 sm:gap-2" data-testid="week-strip">
        {view.week.map((d, i) => {
          const selected = d.day === view.selectedDay;
          return (
            <li key={d.day}>
              <Link
                href={d.isToday ? "/ielts/plan" : `/ielts/plan?day=${d.day}`}
                aria-current={selected ? "date" : undefined}
                className={cn(
                  "flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl border px-0.5 py-2 text-xs",
                  d.rest ? "bg-muted text-muted-foreground" : "bg-card hover:bg-muted",
                  d.isToday && "font-bold",
                  selected && "border-2 border-primary bg-primary/10",
                )}
              >
                <span>{WEEKDAYS[locale][i]}</span>
                <span className="text-sm">{Number(d.day.slice(8, 10))}</span>
                <span className="flex h-2 gap-0.5" aria-hidden>
                  {d.skills.slice(0, 3).map((s) => (
                    <span key={s} className={cn("size-1.5 rounded-full", SKILL_TONE[s].dot)} />
                  ))}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function OtherDay({ view, locale }: { view: PlanView; locale: Locale }) {
  const today = view.today.day;
  const past = view.selectedDay < today;
  const index = view.week.findIndex((d) => d.day === view.selectedDay);
  const sunday = index === 6;
  const restDay = view.week[index]?.rest ?? false;
  const missed = view.dayItems.filter((i) => !i.optional && !i.done).length;
  return (
    <section className={cn(card, "space-y-3 p-4 md:p-6")} data-testid="other-day">
      <h2 className="text-lg font-semibold">{shortDate(view.selectedDay, locale)}</h2>
      {sunday && <p className="text-sm font-medium text-primary-text">{t(locale, "plan.sundayCheck")}</p>}
      {past || !view.dayItems.length ? (
        missed > 0 && <p className="rounded-xl bg-warning/15 p-3 text-sm">{fill(t(locale, "plan.missed"), { n: missed })}</p>
      ) : (
        <p className="text-sm text-muted-foreground">{t(locale, "plan.preview")}</p>
      )}
      {view.dayItems.length === 0 ? (
        restDay && <p className="rounded-xl bg-muted p-3 text-sm">{t(locale, "plan.dayRest")}</p>
      ) : (
        <ul className="space-y-2">
          {view.dayItems.map((item) => {
            const Icon = kindIcon(item.kind);
            const tone = item.skill ? SKILL_TONE[item.skill] : null;
            return (
              <li key={item.id} className="flex items-center gap-3 rounded-2xl border p-3">
                <span className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-xl", tone ? cn(tone.bg, tone.text) : "bg-primary/10 text-primary-text")}>
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block truncate text-sm font-medium", item.done && "line-through opacity-70")}>{taskTitle(locale, item)}</span>
                  <span className="text-xs text-muted-foreground">
                    {fill(t(locale, "plan.minutes"), { n: item.minutes })}
                    {item.optional && ` · ${t(locale, "plan.optional")}`}
                  </span>
                </span>
                {past && !item.done && !item.optional && (
                  <Link href={taskHref(item)} className="inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium hover:bg-muted">
                    {t(locale, "plan.makeup")}
                  </Link>
                )}
                {item.done && <span className={cn(chip, "bg-success/12 text-success")}>{t(locale, "plan.done")}</span>}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function Journey({ view, locale }: { view: PlanView; locale: Locale }) {
  const currentTier = TIERS.indexOf(view.tier);
  return (
    <details className={cn(card, "group p-4 md:p-6")} data-testid="journey">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-lg font-semibold">
        {fill(t(locale, "plan.yourWeeks"), { n: view.totalWeeks })}
        <ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="mt-4 space-y-5">
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TIERS.map((tier, i) => (
            <li key={tier} className={cn("rounded-2xl border p-3 text-sm", i === currentTier ? "border-2 border-primary bg-primary/10 font-semibold" : "text-muted-foreground")}>
              {t(locale, `tier.${tier}`)}
              {i === currentTier && (
                <span className="mt-1 flex items-center gap-1 text-xs text-primary-text">
                  <MapPin className="size-3.5" aria-hidden />
                  {t(locale, "plan.youAreHere")}
                </span>
              )}
            </li>
          ))}
        </ol>
        <div>
          <h3 className="mb-2 text-sm font-semibold">{t(locale, "plan.milestones")}</h3>
          <ol className="space-y-2">
            {view.milestones.map((m) => (
              <li key={m.index} className={cn("flex flex-wrap items-center justify-between gap-2 rounded-2xl border p-3 text-sm", m.index === view.milestone.index && "border-primary")}>
                <span className="font-medium">{fill(t(locale, "plan.milestoneItem"), { m: m.index, b: band(m.target) })}</span>
                <span className="text-muted-foreground">
                  {shortDate(m.endDay, locale)}
                  {m.extendedBy > 0 && <span className={cn(chip, "ml-2 bg-warning/12 text-warning")}>{t(locale, "plan.extended")}</span>}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <p className="text-sm">
          <span className={cn(chip, view.feasibility.label === "feasible" ? "bg-success/12 text-success" : "bg-warning/12 text-warning")}>{t(locale, `feas.${view.feasibility.label}`)}</span>{" "}
          <span className="text-muted-foreground">
            {fill(t(locale, "plan.feasHours"), { a: view.feasibility.hoursNeeded.min, b: view.feasibility.hoursNeeded.max, c: view.feasibility.hoursAvailable, m: view.minutesPerDay })}
          </span>
        </p>
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {view.weeks.map((w) => (
            <li key={w.week} className={cn("rounded-2xl border p-3 text-xs", w.isCurrent && "border-2 border-primary bg-primary/10", w.week < view.weekIndex && "opacity-60")}>
              <p className="text-sm font-semibold">{fill(t(locale, "plan.weekCard"), { n: w.week })}</p>
              <p className="text-muted-foreground">{t(locale, `tier.${w.tier}`)}</p>
              {w.focusSkill && <p className={SKILL_TONE[w.focusSkill].text}>{fill(t(locale, "plan.focus"), { skill: t(locale, `skill.${w.focusSkill}`) })}</p>}
              {w.isExtension && <p className="text-warning">{t(locale, "plan.extended")}</p>}
            </li>
          ))}
        </ol>
      </div>
    </details>
  );
}

export default async function PlanPage({ searchParams }: { searchParams: Promise<{ day?: string }> }) {
  const { day } = await searchParams;
  const [profile, view] = await Promise.all([getProfile(), settle(callApi<PlanView>("GET", `/ielts/plan${day && /^\d{4}-\d{2}-\d{2}$/.test(day) ? `?day=${day}` : ""}`))]);
  const locale = toLocale(profile.locale);
  if (!view) return <BlockError locale={locale} href="/ielts/plan" />;
  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <Banner view={view} locale={locale} />
      <WeekStrip view={view} locale={locale} />
      {view.selectedDay === view.today.day ? <TodayPlanBlock plan={view.today} locale={locale} showFocus /> : <OtherDay view={view} locale={locale} />}
      <Journey view={view} locale={locale} />
    </div>
  );
}
