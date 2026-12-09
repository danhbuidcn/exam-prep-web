import Link from "next/link";
import { Check, ChevronLeft, ChevronRight, Flame, Play, Star, Trophy } from "lucide-react";
import type { RoadDays, TodayView } from "@exam-prep/core";
import { Ring, btnOutline, btnPrimary, card, chip } from "@/components/plan/shared";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { DaySide } from "./day-side";
import { DayUpcoming } from "./day-upcoming";
import { ICON_CELL, KIND } from "@/components/road/item-kind";
import "./today.css";
import { PaceCard } from "@/components/road/pace-card";
import { RoadWeeks } from "./road-weeks";

export function DayTabs({ active, locale }: { active: "today" | "road"; locale: Locale }) {
  const tab = (id: "today" | "road", href: string, label: string) => (
    <Link
      href={href}
      role="tab"
      aria-selected={active === id}
      className={cn(
        "inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold",
        active === id ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {label}
    </Link>
  );
  return (
    <div role="tablist" className="inline-flex w-fit rounded-full bg-muted p-1" data-testid="day-tabs">
      {tab("today", "/ielts/plan/today", t(locale, "day.tabToday"))}
      {tab("road", "/ielts/plan", t(locale, "day.tabRoad"))}
    </div>
  );
}

function Why({ plan, locale }: { plan: TodayView; locale: Locale }) {
  if (!plan.surveyed) {
    return (
      <p className="text-sm text-muted-foreground" data-testid="day-why">
        {t(locale, "day.whyNone")}{" "}
        <Link href="/ielts/diagnostic" className="inline-flex min-h-11 items-center font-semibold text-primary">
          {t(locale, "day.doSurvey")}
        </Link>
      </p>
    );
  }
  if (plan.startDay <= 1) return null;
  return (
    <p className="text-sm text-muted-foreground" data-testid="day-why">
      {fill(t(locale, "day.whySurvey"), { d: plan.startDay, b: plan.band?.toFixed(1) ?? "", k: plan.startDay - 1 })}
    </p>
  );
}

const HERO =
  "relative overflow-hidden rounded-[var(--radius-hero)] border border-primary/30 bg-gradient-to-br from-primary/20 to-card to-70% p-5 shadow-[var(--elev-card)] md:p-6";
const DOT: Record<string, string> = {
  done: "bg-success border-success",
  now: "border-[3px] border-primary bg-card",
  later: "bg-muted border-input",
  skipped: "bg-muted border-input opacity-40",
};

export function TodayScreen({ plan, locale }: { plan: TodayView; locale: Locale }) {
  if (plan.finished) {
    return (
      <div className="flex max-w-xl flex-col gap-4" data-testid="day-today">
        <DayTabs active="today" locale={locale} />
        <section className={cn(HERO, "flex flex-col items-center gap-3 p-8 text-center")} data-testid="day-end">
          <span className="day-burst" aria-hidden>
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className="flex size-14 items-center justify-center rounded-full bg-success/14 text-success">
            <Trophy className="size-8" aria-hidden />
          </span>
          <h1 className="text-2xl font-bold">{t(locale, "day.endTitle")}</h1>
          <p className="text-sm text-muted-foreground">{fill(t(locale, "day.endSub"), { n: plan.total, s: plan.streak })}</p>
          <Link href="/ielts/plan" className={btnOutline}>
            {t(locale, "day.seeRoad")}
          </Link>
        </section>
      </div>
    );
  }
  const next = plan.items[plan.next];
  const tag = plan.tag === "check" ? "day.tagCheck" : plan.tag === "review" ? "day.tagReview" : null;
  const started = plan.items.some((i) => i.done);
  const items = plan.items;
  const doneCount = items.filter((i) => i.done).length;
  const minutesLeft = items.filter((i) => !i.done).reduce((m, i) => m + i.minutes, 0);
  return (
    <div className="flex flex-col gap-4" data-testid="day-today">
      <DayTabs active="today" locale={locale} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-8">
        <div className="flex min-w-0 flex-col gap-4">
          <section className={cn(HERO, "grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-4")} data-testid="day-hero">
            <Ring
              value={items.length ? doneCount / items.length : 0}
              size={72}
              label={`${items.length ? Math.round((doneCount / items.length) * 100) : 0}%`}
              labelClassName="text-sm"
            />
            <header className="flex min-w-0 flex-col items-start gap-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary-text" data-testid="day-eyebrow">
                {fill(t(locale, "day.eyebrow"), { n: plan.day, total: plan.total, tier: t(locale, `tier.${plan.tier}`) })}
              </p>
              <h1 className="text-[22px] font-bold leading-[30px]" data-testid="day-title">
                {plan.title}
              </h1>
              <p className="text-sm text-muted-foreground">
                {fill(t(locale, "day.totals"), { n: items.length - doneCount, m: minutesLeft })}
              </p>
              {tag && (
                <span className={cn(chip, plan.tag === "check" ? "bg-warning/18 text-warning" : "bg-muted text-muted-foreground")}>
                  {t(locale, tag)}
                </span>
              )}
            </header>
            {plan.streak > 0 && (
              <span
                className="inline-flex h-8 items-center gap-1 rounded-full bg-warning/18 px-3 font-bold text-warning"
                aria-label={fill(t(locale, "day.streak"), { n: plan.streak })}
              >
                <Flame className="size-[18px]" aria-hidden />
                {plan.streak}
              </span>
            )}
            {next?.href && (
              <Link
                href={next.href}
                className={cn(
                  btnPrimary,
                  "col-span-full h-[52px] w-full text-base shadow-[var(--elev-card)] hover:-translate-y-px hover:shadow-[var(--elev-lift)]",
                )}
                data-testid="day-go"
              >
                <Play className="size-[18px]" aria-hidden />
                {plan.reached ? fill(t(locale, "day.continueStep"), { n: plan.day }) : t(locale, started ? "day.continue" : "day.start")}
              </Link>
            )}
          </section>
          <ul className="flex flex-col gap-2.5">
            {plan.items.map((item, i) => {
              const [skill, Icon] = KIND[item.kind] ?? (["p", Star] as const);
              return (
                <li
                  key={item.key}
                  data-testid="day-item"
                  data-done={item.done}
                  className={cn(card, "flex min-h-[68px] items-center gap-3.5 px-4 py-3", i === plan.next && "border-primary")}
                >
                  <span aria-hidden className={cn("flex size-11 flex-none items-center justify-center rounded-[14px]", ICON_CELL[skill])}>
                    <Icon className="size-5" />
                  </span>
                  <span className={cn("min-w-0 flex-1 font-semibold", item.done && "text-muted-foreground line-through")}>
                    {item.title}
                  </span>
                  <span className="flex-none text-[13px] tabular-nums text-muted-foreground">
                    {fill(t(locale, "day.min"), { n: item.minutes })}
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-7 flex-none items-center justify-center rounded-full border-2",
                      item.done ? "day-pop border-primary bg-primary text-primary-foreground" : "border-input",
                    )}
                  >
                    {item.done && <Check className="size-4" />}
                  </span>
                </li>
              );
            })}
          </ul>
          <PaceCard pace={plan.pace} day={plan.day} last={plan.total} locale={locale} />
          {plan.goal && <p className="max-w-[760px] text-[15px] leading-6">{plan.goal}</p>}
          <Why plan={plan} locale={locale} />
          <DayUpcoming steps={plan.upcoming} locale={locale} />
          {plan.reached && (
            <div className="flex items-center gap-3" data-testid="day-reached">
              <span className="flex size-11 flex-none items-center justify-center rounded-full bg-success/14 text-success">
                <Check className="size-6" aria-hidden />
              </span>
              <div className="flex flex-col">
                <b>{t(locale, "day.reached")}</b>
                <span className="inline-flex items-center gap-1 text-[13px] text-muted-foreground">
                  <Flame className="size-3.5" aria-hidden />
                  {fill(t(locale, "day.streak"), { n: plan.streak })}
                </span>
              </div>
            </div>
          )}
          <div className="flex items-center justify-between gap-3 border-t pt-2 lg:hidden" aria-label={t(locale, "day.week")}>
            <span className="text-xs text-muted-foreground">{t(locale, "day.week")}</span>
            <span className="inline-flex gap-2.5" data-testid="day-week">
              {plan.week.map((d) => (
                <span
                  key={d.day}
                  role="img"
                  aria-label={fill(t(locale, `day.dot.${d.dot}`), { n: d.day })}
                  className={cn("size-3 rounded-full border", DOT[d.dot])}
                />
              ))}
            </span>
          </div>
        </div>
        <DaySide plan={plan} locale={locale} />
      </div>
    </div>
  );
}

export function RoadScreen({ road, locale }: { road: RoadDays; locale: Locale }) {
  const finished = road.current > road.total;
  const summary = finished
    ? t(locale, "day.roadDone")
    : fill(t(locale, "day.roadSummary"), { n: road.current, total: road.total, u: road.unit ?? 1, tier: t(locale, `tier.${road.tier}`) });
  const open = road.weeks.find((w) => w.current)?.week ?? road.weeks.at(-1)?.week ?? 1;
  return (
    <div className="flex max-w-[880px] flex-col gap-4" data-testid="day-road">
      <Link
        href="/ielts/plan"
        className="inline-flex min-h-11 w-fit items-center gap-1 text-sm font-semibold text-primary"
        data-testid="day-road-back"
      >
        <ChevronLeft className="size-4" aria-hidden />
        {t(locale, "map.back")}
      </Link>
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">{t(locale, "map.listTitle")}</h1>
        <p className="text-sm text-muted-foreground" data-testid="day-road-summary">
          {summary}
        </p>
      </header>
      {road.startDay > 1 && (
        <p className="flex min-h-11 items-center gap-2 px-1 text-sm text-muted-foreground" data-testid="day-skipped">
          <ChevronRight className="size-4" aria-hidden />
          {fill(t(locale, "day.skipped"), { n: road.startDay - 1 })}
        </p>
      )}
      <RoadWeeks
        weeks={road.weeks}
        openWeek={open}
        labels={{
          weekRow: t(locale, "day.weekRow"),
          weekUnit: t(locale, "day.weekUnit"),
          dayRow: t(locale, "day.dayRow"),
          here: t(locale, "day.here"),
          locked: t(locale, "day.locked"),
          tiers: {
            pre: t(locale, "tier.pre"),
            foundation: t(locale, "tier.foundation"),
            format: t(locale, "tier.format"),
            precision: t(locale, "tier.precision"),
          },
        }}
        vi={locale === "vi"}
      />
    </div>
  );
}
