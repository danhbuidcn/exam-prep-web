import type { AttemptAnswers } from "@exam-prep/shared";
import { getTestById, listTests } from "../../content/tests-repo";
import { localDay } from "../../progress/streak";
import { gradeAttempt } from "../../scoring/grade-test";
import type { UserContext } from "../../user-context";
import { roundOverall } from "../band";
import { emptyActivity, type DayActivity } from "../completion";
import { addDays } from "../dates";
import type { PartCandidate, TypeStat } from "../pick-content";
import { rows } from "./profile";

/** Share correct and time of each question type in submitted Reading / Listening attempts since `since`. */
export async function readTypeStats({ db }: UserContext, since: string | null): Promise<{ stats: TypeStat[]; lastDone: Map<string, string> }> {
  let query = db
    .from("attempts")
    .select("test_ref, content_version, skill, parts, answers, elapsed_seconds, submitted_at")
    .eq("status", "submitted")
    .neq("mode", "diagnostic")
    .not("test_ref", "is", null)
    .order("submitted_at", { ascending: false })
    .limit(300);
  if (since) query = query.gte("submitted_at", since);
  const stats = new Map<string, TypeStat>();
  const lastDone = new Map<string, string>();
  for (const attempt of rows(await query)) {
    const test = await getTestById(attempt.test_ref!, attempt.content_version!);
    if (!test) continue;
    const typeOf = new Map<string, string>();
    for (const section of test.body.sections) for (const group of section.groups) for (const q of group.questions) typeOf.set(q.id, group.type);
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

/** Every part of every Reading (of the learner's module) or Listening test. */
export async function readPartPool(skill: "reading" | "listening", module: "academic" | "general"): Promise<PartCandidate[]> {
  const tests = await listTests({ program: "ielts", skill, ...(skill === "reading" ? { module } : {}) });
  const out: PartCandidate[] = [];
  for (const summary of tests) {
    const test = await getTestById(summary.id, summary.version);
    if (!test) continue;
    for (const section of test.body.sections) {
      const types: Record<string, number> = {};
      for (const group of section.groups) for (const q of group.questions) types[group.type] = (types[group.type] ?? 0) + (q.selectCount ?? 1);
      out.push({ testId: test.id, title: test.title, partNumber: section.partNumber, types });
    }
  }
  return out;
}

/** What the learner did on each local day from `fromDay` to `toDay`. */
export async function readActivity({ db }: UserContext, fromDay: string, toDay: string, timezone: string): Promise<Map<string, DayActivity>> {
  // One day of margin on each side covers every time zone; rows are then bucketed by local day.
  const from = `${addDays(fromDay, -1)}T00:00:00Z`;
  const to = `${addDays(toDay, 2)}T00:00:00Z`;
  const [xp, words, cards, checks, attempts] = await Promise.all([
    db.from("xp_events").select("kind, ref, created_at").gte("created_at", from).lt("created_at", to).in("kind", ["vocab_session", "grammar_correct", "dictation_sentence"]),
    db.from("user_words").select("created_at").gte("created_at", from).lt("created_at", to),
    db.from("srs_cards").select("created_at").gte("created_at", from).lt("created_at", to),
    db.from("grammar_checks").select("finished_at").gte("finished_at", from).lt("finished_at", to),
    db.from("attempts").select("id, skill, test_ref, mode, parent_id, submitted_at").eq("status", "submitted").gte("submitted_at", from).lt("submitted_at", to),
  ]);
  const out = new Map<string, DayActivity>();
  const at = (timestamp: string) => {
    const day = localDay(new Date(timestamp), timezone);
    if (day < fromDay || day > toDay) return null;
    if (!out.has(day)) out.set(day, emptyActivity());
    return out.get(day)!;
  };
  const grammarDays = new Set<string>();
  const dictations = new Set<string>();
  for (const e of rows(xp)) {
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
  for (const w of [...rows(words), ...rows(cards)]) if (at(w.created_at)) newWordDays.add(localDay(new Date(w.created_at), timezone));
  for (const day of newWordDays) out.get(day)!.newWords = 1;
  for (const c of rows(checks)) {
    const activity = c.finished_at ? at(c.finished_at) : null;
    if (activity) activity.grammarChecks += 1;
  }
  for (const a of rows(attempts)) {
    const activity = at(a.submitted_at!);
    if (!activity || a.mode === "diagnostic") continue;
    if (a.mode === "exam" && !a.parent_id) activity.exams += 1;
    else if (a.skill === "reading" || a.skill === "listening") activity.attempts.push({ skill: a.skill === "reading" ? "r" : "l", testRef: a.test_ref });
  }
  return out;
}

/** Overall band of each finished exam (Listening + Reading) submitted in [from, to). */
export async function readExamBands({ db }: UserContext, from: string, to: string): Promise<number[]> {
  const parents = rows(
    await db.from("attempts").select("id").eq("mode", "exam").is("parent_id", null).eq("status", "submitted").gte("submitted_at", from).lt("submitted_at", to),
  );
  if (!parents.length) return [];
  const children = rows(await db.from("attempts").select("parent_id, band").in("parent_id", parents.map((p) => p.id)).not("band", "is", null));
  return parents
    .map((p) => children.filter((c) => c.parent_id === p.id).map((c) => Number(c.band)))
    .filter((bands) => bands.length)
    .map((bands) => roundOverall(bands.reduce((a, b) => a + b, 0) / bands.length));
}
