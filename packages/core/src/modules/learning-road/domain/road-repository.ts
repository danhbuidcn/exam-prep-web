import type { SkillCode } from "../../study";
import type { ExamQuestion } from "./unit-exam";

export type CheckRow = {
  milestone: number;
  attempt: number;
  passed: boolean;
  target: number;
  overall: number;
  bands: Record<SkillCode, number>;
  words: number;
  words_needed: number;
  low_skills: SkillCode[];
  focus_skills: SkillCode[];
  words_missing: number;
  created_at: string;
};

export type NewCheck = Omit<CheckRow, "created_at">;
export type DoneRow = { item_key: string; done_at: string };
export type UnitExamRow = { unit: number; questions: ExamQuestion[]; finished_at: string | null };

export type RoadRepository = {
  doneItems(): Promise<DoneRow[]>;
  doneDayItems(): Promise<DoneRow[]>;
  markDone(userId: string, key: string, kind: string): Promise<void>;
  checks(): Promise<CheckRow[]>;
  passedMilestones(): Promise<{ milestone: number; created_at: string }[]>;
  addCheck(userId: string, check: NewCheck): Promise<CheckRow>;
  passedUnitExams(): Promise<{ unit: number; finished_at: string }[]>;
  passedPronSteps(): Promise<{ step_code: string; passed_at: string }[]>;
  saveStartUnit(userId: string, unit: number): Promise<void>;
  saveStartDay(userId: string, day: number): Promise<void>;
  learnedWords(): Promise<number>;
  examSubmittedSince(since: string): Promise<boolean>;
  createUnitExam(userId: string, unit: number, questions: ExamQuestion[]): Promise<{ id: string }>;
  findUnitExam(id: string): Promise<UnitExamRow | null>;
  gradeUnitExam(id: string, grade: { score: number; passed: boolean }, at: string): Promise<boolean>;
};

export type RoadWordContent = {
  groupWordIds(slugs: string[]): Promise<string[]>;
  words(ids: string[]): Promise<{ id: string; lemma: string; meaning_vi: string | null }[]>;
};
