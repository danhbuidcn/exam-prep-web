import type { AttemptAnswers } from "@exam-prep/shared";
import { getTestById, gradeAttempt, listTests } from "../../mock-test";
import { localDay } from "../../study";
import { roundOverall } from "../domain/band";
import { emptyActivity, type DayActivity } from "../domain/completion";
import { addDays } from "../domain/dates";
import type { PartCandidate, TypeStat } from "../domain/pick-content";
import type { PlanPorts } from "./plan-ports";

export async function readTypeStats(ports: PlanPorts, since: string | null): Promise<{ stats: TypeStat[]; lastDone: Map<string, string> }> {
  const stats = new Map<string, TypeStat>();
  const lastDone = new Map<string, string>();
  for (const attempt of await ports.store.typeStatAttempts(since)) {
    const test = await getTestById(attempt.test_ref!, attempt.content_version!);
    if (!test) continue;
    const typeOf = new Map<string, string>();
    for (const section of test.body.sections)
      for (const group of section.groups) for (const q of group.questions) typeOf.set(q.id, group.type);
    const graded = gradeAttempt(test.body, (attempt.answers ?? {}) as AttemptAnswers, attempt.parts);
    const perQuestion = graded.questions.length ? (attempt.elapsed_seconds ?? 0) / graded.questions.length : 0;
    for (const q of graded.questions) {
      const type = typeOf.get(q.id) ?? "other";
      const key = `${test.skill}:${type}`;
      const stat = stats.get(key) ?? { type, skill: test.skill as TypeStat["skill"], questions: 0, correct: 0, seconds: 0 };
      stat.questions += q.max;
      stat.correct += q.points;
      stat.seconds += perQuestion;
      stats.set(key, stat);
    }
    const day = attempt.submitted_at!.slice(0, 10);
    const parts = attempt.parts.length ? attempt.parts : test.body.sections.map((s) => s.partNumber);
    for (const part of parts) {
      const key = `${attempt.test_ref}:${part}`;
      if (!lastDone.has(key) || lastDone.get(key)! < day) lastDone.set(key, day);
    }
  }
  return { stats: [...stats.values()], lastDone };
}

export async function readPartPool(skill: "reading" | "listening", module: "academic" | "general"): Promise<PartCandidate[]> {
  const tests = await listTests({ program: "ielts", skill, ...(skill === "reading" ? { module } : {}) });
  const out: PartCandidate[] = [];
  for (const summary of tests) {
    const test = await getTestById(summary.id, summary.version);
    if (!test) continue;
    for (const section of test.body.sections) {
      const types: Record<string, number> = {};
      for (const group of section.groups)
        for (const q of group.questions) types[group.type] = (types[group.type] ?? 0) + (q.selectCount ?? 1);
      out.push({ testId: test.id, title: test.title, partNumber: section.partNumber, types });
    }
  }
  return out;
}

export async function readActivity(ports: PlanPorts, fromDay: string, toDay: string, timezone: string): Promise<Map<string, DayActivity>> {
  const from = `${addDays(fromDay, -1)}T00:00:00Z`;
  const to = `${addDays(toDay, 2)}T00:00:00Z`;
  const { xp, words, cards, checks, attempts } = await ports.store.activityRows(from, to);
  const out = new Map<string, DayActivity>();
  const at = (timestamp: string) => {
    const day = localDay(new Date(timestamp), timezone);
    if (day < fromDay || day > toDay) return null;
    if (!out.has(day)) out.set(day, emptyActivity());
    return out.get(day)!;
  };
  const grammarDays = new Set<string>();
  const dictations = new Set<string>();
  for (const e of xp) {
    const activity = at(e.created_at);
    if (!activity) continue;
    if (e.kind === "vocab_session") activity.vocabSessions += 1;
    else if (e.kind === "grammar_correct") grammarDays.add(localDay(new Date(e.created_at), timezone));
    else if (e.kind === "dictation_sentence") {
      const key = `${localDay(new Date(e.created_at), timezone)}:${(e.ref ?? "").split(":")[0]}`;
      if (!dictations.has(key)) {
        dictations.add(key);
        activity.dictations += 1;
      }
    }
  }
  for (const day of grammarDays) out.get(day)!.grammar = 1;
  const newWordDays = new Set<string>();
  for (const w of [...words, ...cards]) if (at(w.created_at)) newWordDays.add(localDay(new Date(w.created_at), timezone));
  for (const day of newWordDays) out.get(day)!.newWords = 1;
  for (const c of checks) {
    const activity = c.finished_at ? at(c.finished_at) : null;
    if (activity) activity.grammarChecks += 1;
  }
  for (const a of attempts) {
    const activity = at(a.submitted_at!);
    if (!activity || a.mode === "diagnostic") continue;
    if (a.mode === "exam" && !a.parent_id) activity.exams += 1;
    else if (a.skill === "reading" || a.skill === "listening")
      activity.attempts.push({ skill: a.skill === "reading" ? "r" : "l", testRef: a.test_ref });
  }
  return out;
}

export async function readExamBands(ports: PlanPorts, from: string, to: string): Promise<number[]> {
  return (await ports.store.examBands(from, to))
    .filter((bands) => bands.length)
    .map((bands) => roundOverall(bands.reduce((a, b) => a + b, 0) / bands.length));
}
