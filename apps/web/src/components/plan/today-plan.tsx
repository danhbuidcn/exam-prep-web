import Link from "next/link";
import { ArrowRight, Check, ChevronDown, Flame, PlayCircle } from "lucide-react";
import type { PlanItemView, ResumeCard, TodayPlan } from "@exam-prep/core";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { band, btnOutline, btnPrimary, card, chip, kindIcon, Ring, SKILL_TONE, taskHref, taskTitle } from "./shared";

function TaskCard({ item, plan, locale, next, primary }: { item: PlanItemView; plan: TodayPlan; locale: Locale; next?: PlanItemView; primary?: boolean }) {
  const Icon = kindIcon(item.kind);
  const tone = item.skill ? SKILL_TONE[item.skill] : null;
  const skillBand = item.skill && (item.kind === "reading" || item.kind === "listening" || item.kind === "weekly_check") ? plan.bands[item.skill] + 0.5 : null;
  return (
    <li className={cn("rounded-2xl border bg-card p-3 sm:p-4", primary && "border-primary/60 bg-primary/5", item.done && "opacity-70")} data-testid="plan-task">
      <div className="flex items-center gap-3">
        <span className={cn("inline-flex size-10 shrink-0 items-center justify-center rounded-xl", tone ? cn(tone.bg, tone.text) : "bg-primary/10 text-primary-text")}>
          {item.done ? <Check className="size-5 text-success" aria-hidden /> : <Icon className="size-5" aria-hidden />}
        </span>
        <div className="min-w-0 flex-1">
          <p className={cn("truncate font-medium", item.done && "line-through")}>{taskTitle(locale, item)}</p>
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
            <span>{fill(t(locale, "plan.minutes"), { n: item.minutes })}</span>
            {skillBand != null && <span>{fill(t(locale, "plan.aboutBand"), { b: band(skillBand) })}</span>}
            {item.makeup && <span className={cn(chip, "bg-warning/12 text-warning")}>{t(locale, "plan.makeup")}</span>}
            {item.optional && <span className={cn(chip, "bg-muted text-muted-foreground")}>{t(locale, "plan.optional")}</span>}
          </p>
        </div>
        {item.done ? (
          <span className={cn(chip, "bg-success/12 text-success")}>{t(locale, "plan.done")}</span>
        ) : (
          <Link href={taskHref(item)} className={cn(primary ? btnPrimary : btnOutline, "shrink-0 px-4")}>
            {t(locale, primary ? "plan.start" : "plan.open")}
            {primary && <ArrowRight className="size-4" aria-hidden />}
          </Link>
        )}
      </div>
      {(item.questionType || next) && !item.done && (
        <details className="group mt-2">
          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1 text-sm font-medium text-primary-text">
            {t(locale, "plan.details")}
            <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <div className="space-y-1 text-sm text-muted-foreground">
            {item.questionType && <p>{fill(t(locale, "plan.questionType"), { type: item.questionType.replaceAll("_", " ") })}</p>}
            {next && <p>{fill(t(locale, "plan.next"), { task: taskTitle(locale, next) })}</p>}
          </div>
        </details>
      )}
    </li>
  );
}

/** F5: today's plan. Shared by the dashboard and the study plan page. */
export function TodayPlanBlock({
  plan,
  locale,
  resume,
  showFocus,
  today,
}: {
  plan: TodayPlan;
  locale: Locale;
  resume?: ResumeCard | null;
  showFocus?: boolean;
  /** Today's goal state: finishing any one item meets it. */
  today?: { met: boolean; streak: number };
}) {
  const pending = plan.required.filter((i) => !i.done);
  const first = pending[0];
  const others = plan.required.filter((i) => i !== first);
  const rest = [...plan.makeup, ...plan.optional];
  const allDone = plan.totalCount > 0 && plan.doneCount === plan.totalCount;
  return (
    <section className={cn(card, "space-y-4 p-4 md:p-6")} aria-labelledby="today-plan-title" data-testid="today-plan">
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground">{fill(t(locale, "plan.weekDaily"), { n: plan.weekIndex })}</p>
          <h2 id="today-plan-title" className="text-xl font-semibold">
            {t(locale, "plan.todayTitle")}
          </h2>
          <p className="mt-1 flex flex-wrap gap-2">
            {plan.optional.length > 0 && <span className={cn(chip, "bg-muted text-muted-foreground")}>{fill(t(locale, "plan.optionalCount"), { n: plan.optional.length })}</span>}
            {showFocus && plan.focusSkill && (
              <span className={cn(chip, SKILL_TONE[plan.focusSkill].bg, SKILL_TONE[plan.focusSkill].text)}>{fill(t(locale, "plan.focus"), { skill: t(locale, `skill.${plan.focusSkill}`) })}</span>
            )}
          </p>
          {today && (
            <p className={cn("mt-1 flex items-center gap-1.5 text-sm", today.met ? "font-medium text-success" : "text-muted-foreground")} data-testid="goal-day">
              {today.met ? <Check className="size-4" aria-hidden /> : <Flame className="size-4 text-warning" aria-hidden />}
              {today.met ? fill(t(locale, "goal.metStreak"), { n: today.streak }) : t(locale, "goal.anyItem")}
            </p>
          )}
        </div>
        {plan.totalCount > 0 && (
          <span className="flex flex-col items-center gap-1" aria-label={fill(t(locale, "plan.doneOf"), { x: plan.doneCount, y: plan.totalCount })}>
            <Ring value={plan.doneCount / plan.totalCount} size={56} done={allDone} label={`${plan.doneCount}/${plan.totalCount}`} />
          </span>
        )}
      </div>

      {resume && (
        <Link href={`/ielts/${resume.skill}/${resume.testId}${resume.parts.length ? `?parts=${resume.parts.join(",")}` : ""}`} className="flex min-h-11 items-center gap-3 rounded-2xl bg-primary/10 p-3 hover:bg-primary/15">
          <PlayCircle className="size-5 shrink-0 text-primary-text" aria-hidden />
          <span className="min-w-0 flex-1 truncate text-sm font-medium">{fill(t(locale, "plan.continue"), { title: resume.title ?? t(locale, `kind.${resume.skill}`) })}</span>
          <ArrowRight className="size-4 shrink-0" aria-hidden />
        </Link>
      )}

      {plan.rest && plan.required.length === 0 && <p className="rounded-2xl bg-muted p-4 text-sm">{t(locale, "plan.restDay")}</p>}

      {allDone && (
        <p className="flex items-center gap-2 rounded-2xl bg-success/12 p-4 text-sm font-medium text-success" data-testid="plan-all-done">
          <Check className="size-5" aria-hidden />
          {t(locale, "plan.allDone")}
        </p>
      )}

      {first && (
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wide text-primary-text">{t(locale, "plan.startHere")}</p>
          <ul>
            <TaskCard item={first} plan={plan} locale={locale} next={pending[1]} primary />
          </ul>
        </div>
      )}

      {others.length > 0 && (
        <ul className="space-y-2">
          {others.map((item) => (
            <TaskCard key={item.id} item={item} plan={plan} locale={locale} />
          ))}
        </ul>
      )}

      {rest.length > 0 && (
        <details className="group" open={allDone || undefined}>
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between rounded-xl px-1 text-sm font-semibold">
            {fill(t(locale, "plan.restOfDay"), { n: rest.length })}
            <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <ul className="mt-2 space-y-2">
            {rest.map((item) => (
              <TaskCard key={item.id} item={item} plan={plan} locale={locale} />
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
