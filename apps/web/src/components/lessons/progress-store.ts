// Learner progress of F5 lessons lives on this device (localStorage); every access is guarded.
import type { AttemptState } from "@exam-prep/core/src/s6/lessons/grade";

export type StepAnswer = {
  state: Exclude<AttemptState, "none">;
  tries: number;
  /** Choice index, or the typed text. */
  value: number | string;
  /** `open` exercise: the tutor's reply. */
  feedback?: { ok: boolean; feedback_vi: string; better: string };
};

export type LessonProgress = {
  /** 0 = intro card, k = step k-1, steps.length + 1 = summary. */
  pos: number;
  answers: Record<number, StepAnswer>;
  /** How many extra explanations were shown per step. */
  extra: Record<number, number>;
  done: boolean;
  /** XP paid when the lesson was first finished on this device (shown in the summary). */
  xp?: number;
  /** Last save time (ms), to find the lesson to continue. */
  updated?: number;
};

const key = (code: string) => `lesson:${code}`;

export const emptyProgress = (): LessonProgress => ({ pos: 0, answers: {}, extra: {}, done: false });

export function loadProgress(code: string): LessonProgress | null {
  try {
    const raw = localStorage.getItem(key(code));
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<LessonProgress>;
    if (typeof p.pos !== "number") return null;
    return { ...emptyProgress(), ...p } as LessonProgress;
  } catch {
    return null;
  }
}

/** Returns false when the browser refused the write. */
export function saveProgress(code: string, p: LessonProgress): boolean {
  try {
    localStorage.setItem(key(code), JSON.stringify({ ...p, updated: Date.now() }));
    return true;
  } catch {
    return false;
  }
}

export function clearProgress(code: string): void {
  try {
    localStorage.removeItem(key(code));
  } catch {}
}

export type LessonStatus = "new" | "doing" | "done";

export function statusOf(p: LessonProgress | null): LessonStatus {
  if (!p) return "new";
  if (p.done) return "done";
  return p.pos > 0 ? "doing" : "new";
}
