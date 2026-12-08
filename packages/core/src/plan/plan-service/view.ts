import type { UserContext } from "../../user-context";
import { tierOf, type SkillCode, type Tier } from "../band";
import { addDays, daysBetween, weekDays, weekdayOf } from "../dates";
import { restDays } from "../generate-week";
import { EXTENSION_WEEKS, milestoneOfWeek, totalWeeks, type Milestone } from "../milestones";
import { check } from "../../db/check";
import { PlanItemView, TodayPlan, toView } from "./learner";
import { Feasibility, feasibilityOf, todayOf } from "./today";
import { ensurePlan, isExtensionWeek } from "./week";

export type PlanDay = { day: string; rest: boolean; skills: SkillCode[]; doneCount: number; totalCount: number; isToday: boolean };
export type WeekCard = { week: number; startDay: string; milestone: number; target: number; tier: Tier; focusSkill: SkillCode | null; isCurrent: boolean; isExtension: boolean };

export type PlanView = {
  today: TodayPlan;
  selectedDay: string;
  /** Tasks of the selected day when it is not today. */
  dayItems: PlanItemView[];
  week: PlanDay[];
  weekIndex: number;
  totalWeeks: number;
  weeksLeft: number;
  tier: Tier;
  focusSkill: SkillCode | null;
  isExtension: boolean;
  predicted: number;
  estimated: boolean;
  target: number;
  examDate: string | null;
  name: string | null;
  minutesPerDay: number;
  milestone: Milestone & { startDay: string; endDay: string };
  milestones: (Milestone & { startDay: string; endDay: string })[];
  milestoneProgress: number;
  feasibility: Feasibility;
  weeks: WeekCard[];
  /** Number of times the current milestone was extended (2+ → suggest more minutes / lower target / later exam). */
  extensions: number;
  /** The route ends after the exam date. */
  pastExam: boolean;
};

export async function readPlanView(ctx: UserContext, selected?: string): Promise<PlanView> {
  const state = await ensurePlan(ctx);
  const { learner, plan, items, route } = state;
  const { profile, today, bands } = learner;
  const days = weekDays(plan.week_start);
  const selectedDay = selected && days.includes(selected) ? selected : today;
  const rest = restDays(profile.daysPerWeek);
  const week = days.map((day, index) => {
    const tasks = items.filter((i) => i.day === day && !i.optional);
    return {
      day,
      rest: rest.includes(index) && !tasks.length,
      skills: [...new Set(tasks.map((t) => t.skill).filter(Boolean))] as SkillCode[],
      doneCount: tasks.filter((t) => t.status === "done").length,
      totalCount: tasks.length,
      isToday: day === today,
    };
  });
  const dated = (m: Milestone) => ({ ...m, startDay: addDays(profile.planStartDate!, (m.startWeek - 1) * 7), endDay: addDays(profile.planStartDate!, (m.endWeek - 1) * 7 + 6) });
  const weekIndex = plan.week_index;
  const total = totalWeeks(route);
  const milestone = dated(milestoneOfWeek(route, weekIndex));
  const span = milestone.endWeek - milestone.startWeek + 1;
  const weeksLeft = Math.max(0, total - weekIndex + 1);
  const tier = tierOf(bands.overall);
  const pastPlans = check(await ctx.db.from("plans").select("week_index, tier, focus_skill, is_extension").eq("program", "ielts")) as {
    week_index: number;
    tier: string;
    focus_skill: string | null;
    is_extension: boolean;
  }[];
  const weeks: WeekCard[] = Array.from({ length: total }, (_, i) => {
    const number = i + 1;
    const m = milestoneOfWeek(route, number);
    const saved = pastPlans.find((p) => p.week_index === number);
    return {
      week: number,
      startDay: addDays(profile.planStartDate!, i * 7),
      milestone: m.index,
      target: m.target,
      tier: (saved?.tier as Tier) ?? tier,
      focusSkill: (saved?.focus_skill as SkillCode | null) ?? (plan.focus_skill as SkillCode | null),
      isCurrent: number === weekIndex,
      isExtension: saved?.is_extension ?? isExtensionWeek(m, number),
    };
  });
  const lastDay = addDays(profile.planStartDate!, total * 7 - 1);
  return {
    today: todayOf(state),
    selectedDay,
    dayItems: selectedDay === today ? [] : items.filter((i) => i.day === selectedDay).map((i) => toView(i)),
    week,
    weekIndex,
    totalWeeks: total,
    weeksLeft,
    tier,
    focusSkill: plan.focus_skill as SkillCode | null,
    isExtension: plan.is_extension,
    predicted: bands.overall,
    estimated: bands.estimated,
    target: profile.targetOverall,
    examDate: profile.examDate,
    name: profile.name,
    minutesPerDay: profile.minutesPerDay,
    milestone,
    milestones: route.map(dated),
    milestoneProgress: Math.min(100, Math.round(((weekIndex - milestone.startWeek + (weekdayOf(today) + 1) / 7) / span) * 100)),
    feasibility: feasibilityOf(bands.overall, profile.targetOverall, weeksLeft, profile.minutesPerDay, profile.daysPerWeek),
    weeks,
    extensions: Math.round(milestone.extendedBy / EXTENSION_WEEKS),
    pastExam: Boolean(profile.examDate && lastDay > profile.examDate && daysBetween(profile.examDate, lastDay) > 6),
  };
}
