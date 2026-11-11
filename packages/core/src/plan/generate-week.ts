// F5 + F6: turns the tier template into the tasks of one week, fitted to the learner's minutes a day.
import type { SkillCode, Tier } from "./band";
import { addDays, weekDays } from "./dates";
import {
  AI_KINDS,
  FALLBACK_KINDS,
  PRACTICE_KIND,
  REST_ORDER,
  SKILL_OF_KIND,
  WEEK_TEMPLATES,
  type PlanKind,
  type TemplateTask,
} from "./week-template";

export type WeekInput = {
  /** Monday of the week. */
  weekStart: string;
  tier: Tier;
  minutesPerDay: number;
  daysPerWeek: number;
  focusSkill: SkillCode;
  /** Skill closest to its target: two of its tasks (three in an extension week) move to the focus skill. */
  nearSkill: SkillCode | null;
  isExtension: boolean;
  /** Sundays that hold a full mock exam (end of a milestone, or the 2 Sundays before the exam). */
  examDays: string[];
  /** Tasks that have a screen; the rest are replaced. */
  available: PlanKind[];
};

export type GeneratedTask = { day: string; kind: PlanKind; skill: SkillCode | null; minutes: number; optional: boolean; position: number };

const MILESTONE_MINUTES = 100;
const PAD_MINUTES = 20;
const MAX_PADS = 8;
const MAX_AI_TASKS = 3;
const CHECK_KINDS: PlanKind[] = ["weekly_check", "milestone_check"];

type Draft = { kind: PlanKind; skill: SkillCode | null; minutes: number };

const toDraft = ([kind, minutes]: TemplateTask): Draft => ({ kind, minutes, skill: SKILL_OF_KIND[kind] ?? null });

/** Days off: Saturday → Thursday → Tuesday → Friday; Sunday is kept. */
export function restDays(daysPerWeek: number): number[] {
  return REST_ORDER.slice(0, Math.max(0, Math.min(REST_ORDER.length, 7 - daysPerWeek)));
}

/** Template tasks of day `weekday` (0 = Monday): the daily column plus the column of that day. */
function templateDay(tier: Tier, weekday: number): { daily: Draft[]; column: Draft[] } {
  const t = WEEK_TEMPLATES[tier];
  if (weekday === 6) return { daily: [toDraft(["vocab_review", 15])], column: t.sunday.map(toDraft) };
  const column = weekday === 5 ? t.saturday : weekday % 2 === 0 ? t.mwf : t.tt;
  return { daily: t.daily.map(toDraft), column: column.map(toDraft) };
}

/** Sunday check: 1 passage + 2 listening sections; or a full mock exam on milestone Sundays. */
function expandChecks(column: Draft[], examDay: boolean): Draft[] {
  if (examDay) {
    const kept = column.filter((d) => d.kind !== "weekly_check" && d.kind !== "reading" && d.kind !== "listening");
    return [{ kind: "milestone_check", skill: null, minutes: MILESTONE_MINUTES }, ...kept];
  }
  return column.flatMap((d) => {
    if (d.kind !== "weekly_check") return [d];
    const reading = Math.round(d.minutes / 3 / 5) * 5;
    return [
      { kind: "weekly_check" as const, skill: "r" as const, minutes: reading },
      { kind: "weekly_check" as const, skill: "l" as const, minutes: d.minutes - reading },
    ];
  });
}

/** A task with no screen yet becomes the first replacement not already in the day, else focus-skill practice. */
function substitute(tasks: Draft[], available: PlanKind[], focus: SkillCode): Draft[] {
  const out: Draft[] = [];
  for (const task of tasks) {
    if (available.includes(task.kind)) {
      out.push(task);
      continue;
    }
    const used = new Set([...out, ...tasks].map((t) => t.kind));
    const kind = FALLBACK_KINDS.find((k) => available.includes(k) && !used.has(k)) ?? PRACTICE_KIND[focus];
    out.push({ kind, minutes: task.minutes, skill: SKILL_OF_KIND[kind] ?? null });
  }
  return out;
}

/** Required tasks fill the budget in priority order; the first that does not fit and all after it are optional. */
function fitBudget(tasks: Draft[], budget: number, focus: SkillCode): Omit<GeneratedTask, "day" | "position">[] {
  let used = 0;
  let overflow = false;
  let aiTasks = 0;
  const out = tasks.map((task) => {
    const isCheck = CHECK_KINDS.includes(task.kind);
    let optional = !isCheck && (overflow || used + task.minutes > budget);
    if (!isCheck && optional) overflow = true;
    if (!optional && AI_KINDS.includes(task.kind)) optional = ++aiTasks > MAX_AI_TASKS;
    if (!optional) used += task.minutes;
    return { ...task, optional };
  });
  for (let pads = 0; used < budget - 10 && pads < MAX_PADS; pads++) {
    const kind = PRACTICE_KIND[focus];
    out.push({ kind, skill: focus, minutes: PAD_MINUTES, optional: false });
    used += PAD_MINUTES;
  }
  // Required first, optional after, each group keeping its order.
  return [...out.filter((t) => !t.optional), ...out.filter((t) => t.optional)];
}

export function generateWeek(input: WeekInput): GeneratedTask[] {
  const rest = restDays(input.daysPerWeek);
  const days = weekDays(input.weekStart);
  const drafts = days.map((_, weekday) => (rest.includes(weekday) ? null : templateDay(input.tier, weekday)));

  // Weak-skill swap: tasks of the skill closest to its target (outside the daily column, Monday–Saturday).
  if (input.nearSkill && input.nearSkill !== input.focusSkill) {
    let swaps = input.isExtension ? 3 : 2;
    for (const day of drafts.slice(0, 6)) {
      if (!day) continue;
      day.column = day.column.map((task) => {
        if (swaps <= 0 || task.skill !== input.nearSkill) return task;
        swaps -= 1;
        return { kind: PRACTICE_KIND[input.focusSkill], skill: input.focusSkill, minutes: task.minutes };
      });
    }
  }

  return days.flatMap((day, weekday) => {
    const draft = drafts[weekday];
    if (!draft) return [];
    const column = weekday === 6 ? expandChecks(draft.column, input.examDays.includes(day)) : draft.column;
    const tasks = substitute([...draft.daily, ...column], input.available, input.focusSkill);
    return fitBudget(tasks, input.minutesPerDay, input.focusSkill).map((task, position) => ({ ...task, day, position }));
  });
}

/** Sundays that hold a full mock exam: the last Sunday of each milestone and the 2 Sundays before the exam date. */
export function examSundays(planStart: string, milestoneEndWeeks: number[], examDate: string | null): string[] {
  const days = milestoneEndWeeks.map((week) => addDays(planStart, (week - 1) * 7 + 6));
  if (examDate) {
    const daysToSunday = (new Date(`${examDate}T00:00:00Z`).getUTCDay() + 7) % 7 || 7;
    const lastSunday = addDays(examDate, -daysToSunday);
    days.push(lastSunday, addDays(lastSunday, -7));
  }
  return [...new Set(days)];
}
