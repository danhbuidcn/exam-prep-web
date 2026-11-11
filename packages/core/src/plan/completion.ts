// F5: tasks mark themselves done from what the learner did that day (no tap on the card needed).
import type { PlanKind } from "./week-template";

/** What the learner did on one day. */
export type DayActivity = {
  vocabSessions: number;
  newWords: number;
  grammar: number;
  grammarChecks: number;
  dictations: number;
  /** Submitted reading / listening attempts (placement checks excluded). */
  attempts: { skill: "r" | "l"; testRef: string | null }[];
  exams: number;
};

export const emptyActivity = (): DayActivity => ({ vocabSessions: 0, newWords: 0, grammar: 0, grammarChecks: 0, dictations: 0, attempts: [], exams: 0 });

export type OpenTask = {
  id: string;
  day: string;
  kind: PlanKind;
  skill: string | null;
  contentRef: string | null;
  optional: boolean;
  /** Day whose activity marked the task done; null while pending. */
  doneDay: string | null;
};

const COUNTERS: Partial<Record<PlanKind, keyof Omit<DayActivity, "attempts">>> = {
  vocab_review: "vocabSessions",
  vocab_new: "newWords",
  grammar: "grammar",
  grammar_check: "grammarChecks",
  dictation: "dictations",
  milestone_check: "exams",
};

/** Uses up one unit of activity for `task`; returns false when there is none left. */
function consume(activity: DayActivity, task: OpenTask): boolean {
  if (task.kind === "reading" || task.kind === "listening" || task.kind === "weekly_check") {
    const skill = task.skill;
    let index = activity.attempts.findIndex((a) => a.skill === skill && task.contentRef && a.testRef === task.contentRef);
    if (index < 0) index = activity.attempts.findIndex((a) => a.skill === skill);
    if (index < 0) return false;
    activity.attempts.splice(index, 1);
    return true;
  }
  const counter = COUNTERS[task.kind];
  if (!counter || activity[counter] <= 0) return false;
  activity[counter] -= 1;
  return true;
}

/**
 * Pending tasks that are now done, with the day whose activity did it. Tasks already done first use up
 * the activity of their day. Then each day's activity covers that day's tasks (required before optional);
 * what is left of today's activity covers make-up tasks (required tasks of earlier days still pending).
 */
export function completedTasks(tasks: OpenTask[], activityByDay: Map<string, DayActivity>, today: string): { id: string; day: string }[] {
  const activity = new Map([...activityByDay].map(([day, a]) => [day, { ...a, attempts: [...a.attempts] }]));
  for (const task of tasks) if (task.doneDay && activity.has(task.doneDay)) consume(activity.get(task.doneDay)!, task);

  const pending = tasks.filter((t) => !t.doneDay);
  const done: { id: string; day: string }[] = [];
  const left = new Set(pending.map((t) => t.id));
  const order = (list: OpenTask[]) => [...list.filter((t) => !t.optional), ...list.filter((t) => t.optional)];
  for (const day of [...new Set(pending.map((t) => t.day))].filter((d) => d <= today).sort()) {
    const dayActivity = activity.get(day);
    if (!dayActivity) continue;
    for (const task of order(pending.filter((t) => t.day === day))) {
      if (consume(dayActivity, task)) {
        done.push({ id: task.id, day });
        left.delete(task.id);
      }
    }
  }
  const todayActivity = activity.get(today);
  if (todayActivity) {
    for (const task of pending.filter((t) => left.has(t.id) && t.day < today && !t.optional)) {
      if (consume(todayActivity, task)) done.push({ id: task.id, day: today });
    }
  }
  return done;
}
