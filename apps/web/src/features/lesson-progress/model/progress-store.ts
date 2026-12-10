import type { AttemptState } from "@exam-prep/core/src/modules/lesson/domain/grade";

export type StepAnswer = {
  state: Exclude<AttemptState, "none">;
  tries: number;
  value: number | string;
  feedback?: { ok: boolean; feedback_vi: string; better: string };
};

export type LessonProgress = {
  pos: number;
  answers: Record<number, StepAnswer>;
  extra: Record<number, number>;
  done: boolean;
  xp?: number;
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
