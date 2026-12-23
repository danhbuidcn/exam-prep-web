export type LessonStatus = "new" | "doing" | "done";
export type TopicStep = "learn" | "practice" | "roleplay" | "quiz" | "result";
export const TOPIC_STEPS: TopicStep[] = ["learn", "practice", "roleplay", "quiz", "result"];

export type ProgressRow = {
  item_id: string;
  lesson_index: number;
  step: TopicStep;
  answers: (number | null)[];
  completed_at: string | null;
  updated_at: string;
};

export const statusOf = (row: ProgressRow | undefined): LessonStatus => (!row ? "new" : row.completed_at ? "done" : "doing");

export type ContinueTarget = { id: string; lesson: number; step: TopicStep };

/**
 * Where "Continue today" points: the lesson opened last and not finished.
 * Nothing started yet → null. Everything started is finished → the first lesson not done, in list order.
 */
export function continueTarget(order: string[], rows: ProgressRow[], lessonsPer = 3): ContinueTarget | null {
  if (!rows.length) return null;
  const open = rows.filter((row) => !row.completed_at).sort((a, b) => b.updated_at.localeCompare(a.updated_at))[0];
  if (open) return { id: open.item_id, lesson: open.lesson_index, step: open.step };
  const done = new Set(rows.map((row) => `${row.item_id}:${row.lesson_index}`));
  for (const id of order) {
    for (let lesson = 0; lesson < lessonsPer; lesson++) if (!done.has(`${id}:${lesson}`)) return { id, lesson, step: "learn" };
  }
  return null;
}
