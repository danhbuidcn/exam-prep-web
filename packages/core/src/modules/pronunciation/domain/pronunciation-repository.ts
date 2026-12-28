import type { PronProgressRow } from "./path";
import type { Content, MistakeRow } from "./pronunciation-content";
import type { NewMistake, StoredProgress } from "./pronunciation-result";
import type { AttemptRow, Step, StoredAnswer } from "./pronunciation-types";

export type PronunciationContent = {
  content(): Promise<Content>;
  audioUrl(path: string | null | undefined): string | null;
};

export type PronunciationProgress = {
  list(userId: string): Promise<PronProgressRow[]>;
  find(userId: string, stepCode: string): Promise<StoredProgress | null>;
  save(userId: string, step: Step, progress: StoredProgress & { last_percent: number }, at: string): Promise<void>;
};

export type PronunciationMistakes = {
  open(userId: string, unitNo?: number): Promise<MistakeRow[]>;
  fix(userId: string, itemRefs: string[], at: string): Promise<void>;
  record(userId: string, wrong: NewMistake[], at: string): Promise<void>;
};

export type PronunciationAttempts = {
  deleteOpen(userId: string, stepCode: string): Promise<void>;
  create(userId: string, step: Step, itemRefs: string[]): Promise<{ id: string }>;
  find(id: string): Promise<AttemptRow | null>;
  findLastFinished(userId: string, stepCode: string): Promise<AttemptRow | null>;
  saveAnswers(id: string, answers: Record<string, StoredAnswer>): Promise<void>;
  finish(id: string, result: { percent: number; passed: boolean }, at: string): Promise<void>;
};

export type SpokenAttempt = { audio: Uint8Array; mimeType: string; durationMs: number; index: number; expectedWord: string };
export type Speech = { hear(attempt: SpokenAttempt): Promise<{ heard: string; score: number | null } | null> };
