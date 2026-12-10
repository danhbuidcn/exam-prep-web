import type { AttemptAnswers } from "@exam-prep/shared";
import type { GeneratedTask } from "./generate-week";
import type { GradedAttempt, PlacementAttempt, ProfileRows } from "./plan-profile";

export type PlanRow = {
  id: string;
  week_index: number;
  week_start: string;
  tier: string;
  milestone: number | null;
  focus_skill: string | null;
  is_extension: boolean;
};

export type ItemRow = {
  id: string;
  day: string;
  kind: string;
  skill: string | null;
  question_type: string | null;
  content_ref: string | null;
  content_parts: number[];
  content_title: string | null;
  minutes: number;
  optional: boolean;
  position: number;
  status: string;
  done_at: string | null;
};

export type NewPlan = Omit<PlanRow, "id">;
export type ItemContent = {
  content_type: string;
  content_ref: string;
  content_parts: number[];
  content_title: string;
  question_type: string | null;
};
export type PastPlan = { week_index: number; tier: string; focus_skill: string | null; is_extension: boolean };

export type TypeStatAttempt = {
  test_ref: string | null;
  content_version: number | null;
  skill: string | null;
  parts: number[];
  answers: AttemptAnswers | null;
  elapsed_seconds: number | null;
  submitted_at: string | null;
};

export type ActivityRows = {
  xp: { kind: string; ref: string | null; created_at: string }[];
  words: { created_at: string }[];
  cards: { created_at: string }[];
  checks: { finished_at: string | null }[];
  attempts: {
    id: string;
    skill: string | null;
    test_ref: string | null;
    mode: string;
    parent_id: string | null;
    submitted_at: string | null;
  }[];
};

export type ResumeRow = { id: string; test_ref: string | null; skill: string | null; parts: number[] | null };

export type DiagnosticAttempt = {
  skill: string;
  answers: AttemptAnswers;
  at: string;
  raw_score: number;
  max_score: number;
  band: number;
  notes: string;
};

export type VocabRows = {
  words: { kind: string; content_ref: string | null; source: string }[];
  cards: { id: string; direction: string; due: string }[];
  logs: { card_id: string; rating: number }[];
};

export type PlanStore = {
  profileRows(userId: string): Promise<ProfileRows>;
  saveProfile(userId: string, patch: { plan_start_date?: string | null; milestone_ext?: number[] }): Promise<void>;
  gradedAttempts(since?: string): Promise<GradedAttempt[]>;
  placementAttempts(): Promise<PlacementAttempt[]>;
  typeStatAttempts(since: string | null): Promise<TypeStatAttempt[]>;
  activityRows(from: string, to: string): Promise<ActivityRows>;
  examBands(from: string, to: string): Promise<number[][]>;
  resumeRow(): Promise<ResumeRow | null>;
  testTitle(testId: string): Promise<string | null>;
  recentDiagnosticNotes(): Promise<(string | null)[]>;
  addDiagnostic(userId: string, attempt: DiagnosticAttempt): Promise<void>;
  planOfWeek(weekStart: string): Promise<PlanRow | null>;
  lastWeekIndex(): Promise<number | null>;
  createPlan(userId: string, plan: NewPlan): Promise<PlanRow | "exists">;
  updatePlan(planId: string, patch: { tier: string; focus_skill: string | null }): Promise<void>;
  pastPlans(): Promise<PastPlan[]>;
  items(planId: string): Promise<ItemRow[]>;
  addItems(userId: string, planId: string, tasks: GeneratedTask[]): Promise<void>;
  dropPendingFrom(planId: string, day: string): Promise<void>;
  setItemContent(itemId: string, content: ItemContent): Promise<void>;
  markItemDone(itemId: string, doneAt: string): Promise<void>;
  feedbackOveralls(since: string | null): Promise<{ skill: string; overall: number | null }[]>;
  xpEventsSince(since: string): Promise<{ amount: number; created_at: string }[]>;
  vocabRows(since: string | null): Promise<VocabRows>;
};
