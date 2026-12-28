export { readAppVersion } from "./modules/app-config";
export { runPending } from "./platform/ai/ai-jobs";
export { db as adminDb } from "./platform/database/supabase-admin";
export { readProfile, updateProfile } from "./modules/account";
export { awardXp, getProgressSummary, type ProgressSummary } from "./modules/progress";
export { dailyGoalXp, goalShare, type DailyGoal } from "./modules/progress";
export { levelFromXp } from "./modules/progress";
export {
  markNotificationsRead,
  readNotifications,
  type NotificationItem,
  type NotificationKind,
  type NotificationsView,
} from "./modules/progress";
export type { UserContext } from "./platform/user-context";
export { addConsent, deleteAccount, readAiUsage, readConsents } from "./modules/account";
export type { ConsentState, Consents } from "./modules/account";
export { adminContentDb, contentDb, hasContentDb } from "./platform/database/content-client";
export { ensureContentExists } from "./modules/mock-test";
export { clearTestCache, getTestById, listTestFacets, listTests } from "./modules/mock-test";
export type { TestFacet, TestRow, TestSummary } from "./modules/mock-test";
export * from "./modules/mock-test";
export { gradeAttempt, guessReason } from "./modules/mock-test";
export type { AttemptResult, PartResult, QuestionResult } from "./modules/mock-test";
export { sectionText, validateTestBody } from "./modules/mock-test";
export { discardAttempt, getAttempt, readResult, saveProgress, startAttempt, submitAttempt, testForTaking } from "./modules/mock-test";
export type { AttemptMode, AttemptRow, ResultDetail, SubmitResult } from "./modules/mock-test";
export { readHistory, readTestProgress } from "./modules/mock-test";
export { historyPage, testListPage } from "./modules/mock-test";
export type { HistoryItem, TestProgress } from "./modules/mock-test";
export { errorLogPage, readErrorLog, setReason } from "./modules/mock-test";
export type { ErrorItem } from "./modules/mock-test";
export {
  advanceExam,
  findOpenExam,
  getExam,
  listExamSeries,
  readExamResult,
  startExam,
  startExamSection,
  EXAM_SECTIONS,
} from "./modules/mock-test";
export type { ExamResult, ExamSeries, ExamState } from "./modules/mock-test";
export * from "./modules/study";
export * from "./modules/vocabulary";
export * from "./modules/grammar";
export * from "./modules/dictation";
export { askNow, aiAvailable } from "./platform/ai/ai-jobs";
export { activateKey, addKey, deleteKey, KEY_PROVIDERS, listKeys, updateKeyModel } from "./platform/ai/user-keys";
export * from "./modules/writing-speaking";
export { grammarTopicFor } from "./modules/writing-speaking";
export { aiQuota } from "./modules/writing-speaking";
export type { GradeState } from "./modules/writing-speaking";
export { feedbackSamples } from "./modules/writing-speaking";
export { clearPromptCache, flattenQuestions } from "./modules/writing-speaking";
export type { FlatQuestion, Toolkit, WritingPrompt } from "./modules/writing-speaking";
export type { SpeakingResult, WritingResult } from "./modules/writing-speaking";
export * from "./modules/study-plan";
export { MASTERY_TYPES, PASSES_TO_MASTER, firstRoundBand, planMasteryOf } from "./modules/study-plan";
export type { MasteryGroup, MasteryState } from "./modules/study-plan";
export type { PlanKind } from "./modules/study-plan";
export { feasibilityOf, focusSkills, readPlanView, readPredictedBands, readTodayPlan, regeneratePlan } from "./modules/study-plan";
export type { Feasibility, PlanDay, PlanItemView, PlanView, TodayPlan, WeekCard } from "./modules/study-plan";
export { finishPlacement, levelOfPart, nextTestlet } from "./modules/study-plan";
export type { DoneTestlet, NextTestlet, PlacementOutcome, PlacementSkill } from "./modules/study-plan";
export { activityCount, heatLevel, readStats, STATS_RANGES } from "./modules/study-plan";
export type { StatsRange, StatsView } from "./modules/study-plan";
export { daysToExamOf, readDashboardHeader, readResume } from "./modules/study-plan";
export type { DashboardHeader, ResumeCard } from "./modules/study-plan";
export type { Milestone } from "./modules/study-plan";
export { readRoad, readRoadUnit, markRoadItemDone, isRoadItemDone, skipDiagnostic, startUnitFor } from "./modules/learning-road";
export { startUnitFromSurvey } from "./modules/learning-road";
export type { RoadDoneResult, RoadHeader, RoadItem, RoadMilestone, RoadStep, RoadUnit, RoadView, StepRef } from "./modules/learning-road";
export { readRoadToday, readTodayTasks, readRoadDays, readRoadMap, markDayItemDone, readPaceChoices } from "./modules/learning-road";
export { startUnitExam, finishUnitExam } from "./modules/learning-road";
export type { UnitExam, UnitExamResult } from "./modules/learning-road";
export { EXAM_MINUTES, EXAM_QUESTIONS, examPassScore } from "./modules/learning-road";
export type { ExamQuestion } from "./modules/learning-road";
export { ROAD_PACES, DEFAULT_PACE, isRoadPace } from "./modules/learning-road";
export type { RoadPace, PaceStatus, PaceKind } from "./modules/learning-road";
export type { MapDay, MapDayKind, MapItem, MapUnit, MapUnitState, RoadMapData } from "./modules/learning-road";
export type { DayDoneResult, PaceChoice, PaceChoices, TodayView } from "./modules/learning-road";
export { ROAD_TOTAL_DAYS, ROAD_TIER_RANGES, startDayForBand, isDayItemKey, todayTasks } from "./modules/learning-road";
export type { TodayTasks } from "./modules/learning-road";
export type { UpcomingStep } from "./modules/learning-road";
export type { DayDot, DayItemView, RoadDays, RoadDayState, RoadWeek, TodayPlan as RoadTodayPlan } from "./modules/learning-road";
export { readMilestone, runMilestoneCheck } from "./modules/learning-road";
export type { MilestoneCheckRecord, MilestoneView } from "./modules/learning-road";
export { MILESTONE_WORDS as ROAD_MILESTONE_WORDS } from "./modules/learning-road";
export type { RetryFocus } from "./modules/learning-road";
export {
  UNITS as ROAD_UNITS,
  STEPS_PER_UNIT as ROAD_STEPS_PER_UNIT,
  MILESTONE_UNITS as ROAD_MILESTONE_UNITS,
  UNIT_TOPICS as ROAD_TOPICS,
  tierOfUnit as roadTierOfUnit,
} from "./modules/learning-road";
export * from "./modules/shadowing/index";
export * from "./modules/topics/index";
export * from "./modules/lesson/index";
export * from "./modules/tutor/index";
export * from "./modules/sample/index";
export * from "./modules/pronunciation";
