export { readAppVersion } from "./app-version/repo";
export { runPending } from "./platform/ai/ai-jobs";
export { db as adminDb } from "./platform/database/supabase-admin";
export { readProfile, updateProfile } from "./profile/repo";
export { awardXp, getProgressSummary, type ProgressSummary } from "./progress/service";
export { dailyGoalXp, goalShare, type DailyGoal } from "./progress/daily-goal";
export { levelFromXp } from "./progress/xp";
export {
  markNotificationsRead,
  readNotifications,
  type NotificationItem,
  type NotificationKind,
  type NotificationsView,
} from "./progress/notifications";
export type { UserContext } from "./platform/user-context";
export { addConsent, deleteAccount, readAiUsage, readConsents } from "./account/repo";
export type { ConsentState, Consents } from "./account/repo";
export { adminContentDb, contentDb, hasContentDb } from "./platform/database/content-client";
export { ensureContentExists } from "./content/ensure-exists";
export { clearTestCache, getTestById, listTestFacets, listTests } from "./content/tests-repo";
export type { TestFacet, TestRow, TestSummary } from "./content/tests-repo";
export * from "./scoring";
export { gradeAttempt, guessReason } from "./scoring/grade-test";
export type { AttemptResult, PartResult, QuestionResult } from "./scoring/grade-test";
export { sectionText, validateTestBody } from "./content/validate-test";
export { discardAttempt, getAttempt, readResult, saveProgress, startAttempt, submitAttempt, testForTaking } from "./attempts/service";
export type { AttemptMode, AttemptRow, ResultDetail, SubmitResult } from "./attempts/service";
export { readHistory, readTestProgress } from "./attempts/service";
export { historyPage, testListPage } from "./attempts/lists";
export type { HistoryItem, TestProgress } from "./attempts/service";
export { errorLogPage, readErrorLog, setReason } from "./attempts/error-log";
export type { ErrorItem } from "./attempts/error-log";
export {
  advanceExam,
  findOpenExam,
  getExam,
  listExamSeries,
  readExamResult,
  startExam,
  startExamSection,
  EXAM_SECTIONS,
} from "./attempts/exam";
export type { ExamResult, ExamSeries, ExamState } from "./attempts/exam";
export * from "./study/srs";
export * from "./study/answers";
export * from "./study/word-list";
export * from "./study/session";
export * from "./study/vocab-service";
export * from "./study/grammar-cards";
export * from "./study/srs-service";
export * from "./study/word-entry";
export * from "./study/group-service";
export * from "./study/grammar-service";
export * from "./study/dictation-service";
export { askNow, aiAvailable } from "./platform/ai/ai-jobs";
export * from "./study/ai-handlers";
export * from "./ws/text";
export * from "./ws/metrics";
export { grammarTopicFor } from "./ws/grammar-map";
export { aiQuota } from "./ws/jobs-state";
export type { GradeState } from "./ws/jobs-state";
export * from "./ws/writing-service";
export * from "./ws/tools";
export * from "./ws/short-writing-service";
export * from "./ws/short-text";
export * from "./ws/speaking-service";
export * from "./ws/examiner";
export * from "./ws/feedback-service";
export { feedbackSamples } from "./ws/samples";
export { clearPromptCache, flattenQuestions } from "./ws/prompts-repo";
export type { Chart, ChartSeries, FlatQuestion, Toolkit, WritingPrompt } from "./ws/prompts-repo";
export type { SpeakingResult, WritingResult } from "./ws/ai-handlers";
export * from "./plan/band";
export * from "./plan/adaptive";
export { MASTERY_TYPES, PASSES_TO_MASTER, firstRoundBand, masteryOf as planMasteryOf } from "./plan/mastery";
export type { MasteryGroup, MasteryState } from "./plan/mastery";
export type { PlanKind } from "./plan/week-template";
export { feasibilityOf, focusSkills, readPlanView, readPredictedBands, readTodayPlan, regeneratePlan } from "./plan/plan-service";
export type { Feasibility, PlanDay, PlanItemView, PlanView, TodayPlan, WeekCard } from "./plan/plan-service";
export { finishPlacement, levelOfPart, nextTestlet } from "./plan/diagnostic-service";
export type { DoneTestlet, NextTestlet, PlacementOutcome, PlacementSkill } from "./plan/diagnostic-service";
export { activityCount, heatLevel, readStats, STATS_RANGES } from "./plan/stats-service";
export type { StatsRange, StatsView } from "./plan/stats-service";
export { daysToExamOf, readDashboardHeader, readResume } from "./plan/dashboard-service";
export type { DashboardHeader, ResumeCard } from "./plan/dashboard-service";
export type { Milestone } from "./plan/milestones";
export { readRoad, readRoadUnit, markRoadItemDone, skipDiagnostic, startUnitFor } from "./road/service";
export { startUnitFromSurvey } from "./road/curriculum";
export type { RoadDoneResult, RoadHeader, RoadItem, RoadMilestone, RoadStep, RoadUnit, RoadView, StepRef } from "./road/service";
export { readRoadToday, readTodayTasks, readRoadDays, readRoadMap, markDayItemDone, readPaceChoices } from "./road/days-service";
export { startUnitExam, finishUnitExam } from "./road/unit-exam-service";
export type { UnitExam, UnitExamResult } from "./road/unit-exam-service";
export { EXAM_MINUTES, EXAM_QUESTIONS, examPassScore } from "./road/unit-exam";
export type { ExamQuestion } from "./road/unit-exam";
export { ROAD_PACES, DEFAULT_PACE, isRoadPace } from "./road/pace";
export type { RoadPace, PaceStatus, PaceKind } from "./road/pace";
export type { MapDay, MapDayKind, MapItem, MapUnit, MapUnitState, RoadMapData } from "./road/day-map";
export type { DayDoneResult, PaceChoice, PaceChoices, TodayView } from "./road/days-service";
export { ROAD_TOTAL_DAYS, ROAD_TIER_RANGES, startDayForBand, isDayItemKey, todayTasks } from "./road/days";
export type { TodayTasks } from "./road/days";
export type { UpcomingStep } from "./road/upcoming";
export type { DayDot, DayItemView, RoadDays, RoadDayState, RoadWeek, TodayPlan as RoadTodayPlan } from "./road/days";
export { readMilestone, runMilestoneCheck } from "./road/milestone-service";
export type { MilestoneCheckRecord, MilestoneView } from "./road/milestone-service";
export { MILESTONE_WORDS as ROAD_MILESTONE_WORDS } from "./road/milestone";
export type { RetryFocus } from "./road/milestone";
export {
  UNITS as ROAD_UNITS,
  STEPS_PER_UNIT as ROAD_STEPS_PER_UNIT,
  MILESTONE_UNITS as ROAD_MILESTONE_UNITS,
  UNIT_TOPICS as ROAD_TOPICS,
  tierOfUnit as roadTierOfUnit,
} from "./road/curriculum";
export * from "./s6/shadowing";
export * from "./s6/lessons";
export * from "./s6/tutor";
export * from "./s6/samples";
export * from "./pronunciation/grade";
export * from "./pronunciation/path";
export * from "./pronunciation/sounds";
export * from "./pronunciation/service";
