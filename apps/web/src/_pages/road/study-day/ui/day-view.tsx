import Link from "next/link";
import { Check, Flame, Play, Trophy } from "lucide-react";
import type { TodayView } from "@exam-prep/core";
import { Ring, btnOutline, btnPrimary, chip } from "@/entities/study-plan";
import { fill, cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { DaySide } from "./day-side";
import { DayUpcoming } from "./day-upcoming";
import { DayTabs } from "./day-tabs";
import { DayItems, DayWeekDots } from "./day-items";
import "./today.css";
import { PaceCard } from "@/features/study-pace";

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
          <DayItems plan={plan} locale={locale} />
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
          <DayWeekDots plan={plan} locale={locale} />
        </div>
        <DaySide plan={plan} locale={locale} />
      </div>
    </div>
  );
}
