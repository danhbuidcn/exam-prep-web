import { AppError } from "@exam-prep/shared";
import { localDay } from "../../study";
import type { PlanKind } from "../../study";
import type { RoadPorts } from "./road-ports";
import { MAIN_QUESTION_TYPES } from "../domain/curriculum/index";
import { roadMap, type RoadMapData } from "../domain/day-map";
import {
  curriculum,
  currentDay,
  dayItemKey,
  paceOf,
  parseDayItemKey,
  roadDays,
  startDayForBand,
  todayPlan,
  todayTasks,
  type DoneOn,
  type RoadDays,
  type TodayPlan,
  type TodayTasks,
} from "../domain/days/index";
import { DEFAULT_PACE, ROAD_PACES, isRoadPace, paceRate, type PaceStatus, type RoadPace } from "../domain/pace";
import { resolveRoadTargets, withRoad, type TargetRequest } from "./road-targets";
import { upcomingAfter, type UpcomingStep } from "../domain/upcoming";

export type DayState = {
  startDay: number;
  today: string;
  doneOn: DoneOn;
  pace: RoadPace;
  mastered: Set<number>;
  band: number | null;
  timezone: string;
  module: "academic" | "general";
  surveyed: boolean;
};

export async function loadDays(ports: RoadPorts): Promise<DayState> {
  const profile = await ports.sources.planProfile();
  const rows = (await ports.road.doneDayItems()).filter((r) => parseDayItemKey(r.item_key));
  const doneOn = new Map(rows.map((r) => [r.item_key, localDay(new Date(r.done_at), profile.timezone)]));
  const [passed, pron] = await Promise.all([ports.road.passedMilestones(), ports.road.passedPronSteps()]);
  const pronPassedAt = new Map(pron.map((p) => [`pron:${p.step_code}`, p.passed_at]));
  for (const day of curriculum.days) {
    day.items.forEach((item, i) => {
      const key = dayItemKey(day.day, i);
      const m = item.kind === "milestone_check" ? Number(String(item.ref).split(":")[1]) : 0;
      const row = passed.find((p) => p.milestone === m);
      if (row) doneOn.set(key, localDay(new Date(row.created_at), profile.timezone));
      const pronAt = item.kind === "pronunciation" ? pronPassedAt.get(String(item.ref)) : undefined;
      if (pronAt && !doneOn.has(key)) doneOn.set(key, localDay(new Date(pronAt), profile.timezone));
    });
  }
  const exams = await ports.road.passedUnitExams();
  const mastered = new Set(exams.map((e) => e.unit));
  for (const exam of exams) {
    const unit = curriculum.units[exam.unit - 1];
    for (let day = unit.first_day; day <= unit.last_day; day++) {
      curriculum.days[day - 1].items.forEach((_, i) => {
        const key = dayItemKey(day, i);
        if (!doneOn.has(key)) doneOn.set(key, localDay(new Date(exam.finished_at), profile.timezone));
      });
    }
  }
  let startDay = profile.roadStartDay;
  if (!startDay) {
    startDay = startDayForBand(profile.currentBand);
    if (profile.currentBand != null) await ports.road.saveStartDay(ports.userId, startDay);
  }
  return {
    startDay,
    today: localDay(ports.now(), profile.timezone),
    doneOn,
    pace: isRoadPace(profile.roadPace) ? profile.roadPace : DEFAULT_PACE,
    mastered,
    band: profile.currentBand,
    timezone: profile.timezone,
    module: profile.module,
    surveyed: profile.currentBand != null,
  };
}

const PLAN_KIND: Partial<Record<string, PlanKind>> = {
  vocab_review: "vocab_review",
  reading: "reading",
  listening: "listening",
  speaking: "speaking",
  speaking_p1: "speaking",
  writing_task1: "writing_t1",
  writing_task2: "writing_t2",
  dictation: "dictation",
  weekly_check: "weekly_check",
  grammar_check: "grammar_check",
  writing_sentence: "writing_sentence",
  writing_paragraph: "writing_paragraph",
};
const FIXED: Partial<Record<string, string>> = {
  mistake_log: "/ielts/error-log",
  shadowing: "/ielts/shadowing",
  foundation_check: "/ielts/mock-tests",
  listening_graded: "/ielts/mock-tests?skill=listening",
  reading_graded: "/ielts/mock-tests?skill=reading",
  question_type_lesson: "/ielts/lessons",
  writing_rewrite: "/ielts/writing/short?mode=sentence",
};

export function directHref(kind: string, ref: string | string[]): string | null {
  const first = [ref].flat()[0] ?? "";
  if (kind === "pronunciation" && first.startsWith("pron:")) return `/ielts/pronunciation/step/${first.slice(5)}`;
  if (kind === "grammar" && first.startsWith("grammar:")) {
    const [path, lesson] = first.slice(8).split("#");
    const topic = path.split("/")[1];
    return topic && lesson ? `/ielts/grammar/${topic}/${lesson}/practice` : topic ? `/ielts/grammar/${topic}` : "/ielts/grammar";
  }
  if (kind === "vocab_new" && first.startsWith("group:")) return `/ielts/vocab/group/${first.slice(6)}`;
  if (kind === "milestone_check") return `/ielts/plan/milestone/${first.split(":")[1] ?? 1}`;
  return FIXED[kind] ?? null;
}

async function withHrefs(ports: RoadPorts, plan: TodayPlan, state: DayState): Promise<TodayPlan> {
  if (plan.finished) return plan;
  const requests: TargetRequest[] = [];
  for (const item of plan.items) {
    const kind = PLAN_KIND[item.kind];
    if (!kind || directHref(item.kind, item.ref)) continue;
    const slug = typeof item.ref === "string" && item.ref.startsWith("qtype:") ? item.ref.slice(6) : null;
    requests.push({
      key: item.key,
      kind,
      skill: null,
      minutes: item.minutes,
      unit: plan.unit ?? 1,
      questionType: slug && MAIN_QUESTION_TYPES.some((q) => q.slug === slug) ? slug : null,
    });
  }
  const bands = { r: state.band ?? 5, l: state.band ?? 5, w: state.band ?? 5, s: state.band ?? 5 };
  const targets = requests.length
    ? await resolveRoadTargets(ports, requests, { today: state.today, module: state.module, bands })
    : new Map();
  return {
    ...plan,
    items: plan.items.map((item) => {
      const href = directHref(item.kind, item.ref) ?? targets.get(item.key)?.href ?? "/ielts/vocab";
      return { ...item, href: withRoad(href, item.key) };
    }),
  };
}

export type TodayView = TodayPlan & { surveyed: boolean; band: number | null; upcoming: UpcomingStep[] };

export async function readRoadToday(ports: RoadPorts): Promise<TodayView> {
  const state = await loadDays(ports);
  const plan = todayPlan({ startDay: state.startDay, doneOn: state.doneOn, today: state.today, pace: state.pace });
  return {
    ...(await withHrefs(ports, plan, state)),
    surveyed: state.surveyed,
    band: state.band,
    upcoming: plan.finished ? [] : upcomingAfter(plan.day),
  };
}

export const readTodayTasks = async (ports: RoadPorts): Promise<TodayTasks> => todayTasks(await readRoadToday(ports));

export async function readRoadDays(ports: RoadPorts): Promise<RoadDays> {
  const state = await loadDays(ports);
  return roadDays({ startDay: state.startDay, doneOn: state.doneOn });
}

export async function readRoadMap(ports: RoadPorts, unit: number | null): Promise<RoadMapData> {
  const state = await loadDays(ports);
  return roadMap({ startDay: state.startDay, doneOn: state.doneOn, today: state.today, pace: state.pace, mastered: state.mastered, unit });
}

export type PaceChoice = { pace: RoadPace; finishOn: string; hours: number; status: PaceStatus };
export type PaceChoices = { current: RoadPace; choices: PaceChoice[] };

export async function readPaceChoices(ports: RoadPorts): Promise<PaceChoices> {
  const state = await loadDays(ports);
  const minutesPerDay = curriculum.days.reduce((sum, d) => sum + d.items.reduce((m, i) => m + i.minutes, 0), 0) / curriculum.days.length;
  return {
    current: state.pace,
    choices: ROAD_PACES.map((pace) => {
      const status = paceOf({ pace, startDay: state.startDay, doneOn: state.doneOn, today: state.today }).status;
      return { pace, finishOn: status.finishOn, hours: Math.round(((minutesPerDay * paceRate(pace, 100)) / 60) * 10) / 10, status };
    }),
  };
}

export type DayDoneResult = {
  key: string;
  day: number;
  alreadyDone: boolean;
  reached: boolean;
  allDone: boolean;
  firstToday: boolean;
  streak: number;
  dayDone: boolean;
  current: number;
};

export async function markDayItemDone(ports: RoadPorts, key: string): Promise<DayDoneResult> {
  const parsed = parseDayItemKey(key);
  const spec = parsed && curriculum.days[parsed.day - 1];
  if (!parsed || !spec || !spec.items[parsed.index]) throw new AppError("item_not_found");
  const state = await loadDays(ports);
  const current = currentDay(state.startDay, state.doneOn);
  if (parsed.day > current || parsed.day < state.startDay) throw new AppError("day_not_open");
  const item = spec.items[parsed.index];
  if (item.kind === "milestone_check") throw new AppError("milestone_finished_by_check");
  const alreadyDone = state.doneOn.has(key);
  const firstToday = !alreadyDone && ![...state.doneOn.values()].includes(state.today);
  if (!alreadyDone) {
    await ports.road.markDone(ports.userId, key, item.kind);
  }
  const doneOn = new Map(state.doneOn).set(key, state.doneOn.get(key) ?? state.today);
  const after = todayPlan({ startDay: state.startDay, doneOn, today: state.today, pace: state.pace });
  return {
    key,
    day: parsed.day,
    alreadyDone,
    reached: after.reached,
    allDone: spec.items.every((_, i) => doneOn.has(dayItemKey(parsed.day, i))),
    firstToday,
    streak: after.streak,
    dayDone: after.day > current,
    current: after.day,
  };
}
