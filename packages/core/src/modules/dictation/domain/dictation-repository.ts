import type { DictationAttempt, DictationItem, DictationMode, SentenceResult } from "./dictation";

export interface DictationContent {
  items(): Promise<DictationItem[]>;
  item(id: string): Promise<DictationItem>;
  audioUrl(audioPath: string | null | undefined): string | null;
}

export type AttemptProgress = {
  results: (SentenceResult | null)[];
  current_index?: number;
  accuracy?: number | null;
  finished_at?: string;
};

export interface DictationAttempts {
  deleteOpen(itemRef: string, mode: DictationMode): Promise<void>;
  start(userId: string, item: { id: string; version: number }, mode: DictationMode): Promise<{ id: string }>;
  find(attemptId: string): Promise<DictationAttempt>;
  findOpen(itemRef: string, mode: DictationMode): Promise<DictationAttempt | null>;
  listNewestFirst(): Promise<DictationAttempt[]>;
  saveProgress(attemptId: string, progress: AttemptProgress): Promise<void>;
  savePosition(attemptId: string, index: number): Promise<void>;
  addHints(attemptId: string, index: number, amount: number): Promise<void>;
  markSeenToday(userId: string, attempt: DictationAttempt, index: number): Promise<boolean>;
  hintsUsedToday(userId: string, itemRef: string, index: number): Promise<number>;
}

export interface XpAwarder {
  awardSentenceOnce(ref: string, xp: number): Promise<boolean>;
}
