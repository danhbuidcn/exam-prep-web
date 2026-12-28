import type { UserContext } from "../../platform/user-context";
import { listDictation } from "../dictation";
import { nextGrammarLesson, nextGrammarLessonIn } from "../grammar";
import { readBandInput, readPlacement, readPlanProfile, readTypeStats } from "../study-plan";
import { vocabToday } from "../vocabulary";
import { listWriting } from "../writing-speaking";
import * as done from "./application/finish-road-item";
import type { RoadPorts } from "./application/road-ports";
import * as days from "./application/road-days";
import * as milestones from "./application/road-milestone";
import * as view from "./application/road-view";
import * as unitExams from "./application/unit-exam";
import { isDayItemKey } from "./domain/days";
import { supabaseRoadRepository, supabaseRoadWords } from "./infrastructure/supabase-road-repository";

export { MILESTONE_UNITS, STEPS_PER_UNIT, UNITS, UNIT_TOPICS, startUnitFromSurvey, tierOfUnit } from "./domain/curriculum";
export { type MapDay, type MapDayKind, type MapItem, type MapUnit, type MapUnitState, type RoadMapData } from "./domain/day-map";
export {
  ROAD_TIER_RANGES,
  ROAD_TOTAL_DAYS,
  isDayItemKey,
  startDayForBand,
  todayTasks,
  type DayDot,
  type DayItemView,
  type RoadDayState,
  type RoadDays,
  type RoadWeek,
  type TodayPlan,
  type TodayTasks,
} from "./domain/days";
export { MILESTONE_WORDS, type RetryFocus } from "./domain/milestone";
export { DEFAULT_PACE, ROAD_PACES, isRoadPace, type PaceKind, type PaceStatus, type RoadPace } from "./domain/pace";
export { EXAM_MINUTES, EXAM_QUESTIONS, examPassScore, type ExamQuestion } from "./domain/unit-exam";
export { type UpcomingStep } from "./domain/upcoming";
export type { DayDoneResult, PaceChoice, PaceChoices, TodayView } from "./application/road-days";
export type { MilestoneCheckRecord, MilestoneView } from "./application/road-milestone";
export type { RoadDoneResult } from "./application/finish-road-item";
export { startUnitFor } from "./application/load-road";
export type { RoadHeader, RoadItem, RoadMilestone, RoadStep, RoadUnit, RoadView, StepRef } from "./application/road-types";
export type { UnitExam, UnitExamResult } from "./application/unit-exam";

function portsOf(ctx: UserContext): RoadPorts {
  const withContext =
    <A extends unknown[], R>(run: (context: UserContext, ...args: A) => R) =>
    (...args: A) =>
      run(ctx, ...args);
  return {
    road: supabaseRoadRepository(ctx.db),
    words: supabaseRoadWords(),
    sources: {
      planProfile: withContext(readPlanProfile),
      bandInput: withContext(readBandInput),
      placement: withContext(readPlacement),
      typeStats: withContext(readTypeStats),
      vocabToday: withContext(vocabToday),
      nextGrammarLesson: withContext(nextGrammarLesson),
      nextGrammarLessonIn: withContext(nextGrammarLessonIn),
      listDictation: withContext(listDictation),
      listWriting: withContext(listWriting),
    },
    userId: ctx.userId,
    now: () => new Date(),
  };
}

export const readRoad = (ctx: UserContext) => view.readRoad(portsOf(ctx));
export const readRoadUnit = (ctx: UserContext, key: string) => view.readRoadUnit(portsOf(ctx), key);
export const markRoadItemDone = (ctx: UserContext, key: string) => done.markRoadItemDone(portsOf(ctx), key);
export const isRoadItemDone = (ctx: UserContext, key: string) =>
  isDayItemKey(key) ? days.isDayItemDone(portsOf(ctx), key) : done.isUnitItemDone(portsOf(ctx), key);
export const skipDiagnostic = (ctx: UserContext) => done.skipDiagnostic(portsOf(ctx));
export const readRoadToday = (ctx: UserContext) => days.readRoadToday(portsOf(ctx));
export const readTodayTasks = (ctx: UserContext) => days.readTodayTasks(portsOf(ctx));
export const readRoadDays = (ctx: UserContext) => days.readRoadDays(portsOf(ctx));
export const readRoadMap = (ctx: UserContext, unit: number | null) => days.readRoadMap(portsOf(ctx), unit);
export const readPaceChoices = (ctx: UserContext) => days.readPaceChoices(portsOf(ctx));
export const markDayItemDone = (ctx: UserContext, key: string) => days.markDayItemDone(portsOf(ctx), key);
export const readMilestone = (ctx: UserContext, m: number) => milestones.readMilestone(portsOf(ctx), m);
export const runMilestoneCheck = (ctx: UserContext, m: number) => milestones.runMilestoneCheck(portsOf(ctx), m);
export const startUnitExam = (ctx: UserContext, unit: number) => unitExams.startUnitExam(portsOf(ctx), unit);
export const finishUnitExam = (ctx: UserContext, id: string, picks: (number | null)[]) => unitExams.finishUnitExam(portsOf(ctx), id, picks);
