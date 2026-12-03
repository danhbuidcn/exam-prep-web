// Q35: "Thi vượt chặng": a mixed quiz on the unit being learned; ≥ 80% counts the whole unit as done and opens the next one.
import { contentDb } from "../content/client";
import { ConflictError, NotFoundError } from "../errors";
import { grammarCatalog } from "../study/grammar-service";
import type { UserContext } from "../user-context";
import { curriculum, currentDay, dayOf, ROAD_TOTAL_DAYS } from "./days";
import { loadDays } from "./days-service";
import { EXAM_MINUTES, EXAM_QUESTIONS, buildExam, gradeExam, seededRandom, type ExamGrade, type ExamQuestion, type GrammarEntry, type VocabEntry } from "./unit-exam";

function check<T>(result: { data: T | null; error: unknown }): T {
  if (result.error) throw result.error;
  return result.data as T;
}

/** Group slugs (`group:<slug>`) and grammar refs (`grammar:<tier>/<topic>[#<lesson>]`) of the unit's days. */
function refsOf(unit: number) {
  const { first_day, last_day } = curriculum.units[unit - 1];
  const groups = new Set<string>();
  const grammar: { topic: string; lesson: string | null }[] = [];
  for (let day = first_day; day <= last_day; day++) {
    for (const item of curriculum.days[day - 1].items) {
      for (const ref of [item.ref].flat()) {
        if ((item.kind === "vocab_new" || item.kind === "vocab_review") && ref.startsWith("group:")) groups.add(ref.slice(6));
        if (item.kind === "grammar" && ref.startsWith("grammar:")) {
          const [path, lesson] = ref.slice(8).split("#");
          grammar.push({ topic: path.split("/")[1] ?? "", lesson: lesson ?? null });
        }
      }
    }
  }
  return { groups: [...groups], grammar };
}

async function vocabPool(unit: number): Promise<VocabEntry[]> {
  const slugs = refsOf(unit).groups;
  if (!slugs.length) return [];
  const groups = check<{ word_ids: string[] }[]>((await contentDb().from("word_groups").select("word_ids").eq("program", "ielts").is("archived_at", null).in("slug", slugs)) as never);
  const ids = [...new Set(groups.flatMap((g) => g.word_ids))];
  const out: VocabEntry[] = [];
  for (let i = 0; i < ids.length; i += 100) {
    const rows = check<{ id: string; lemma: string; meaning_vi: string | null }[]>(
      (await contentDb().from("words").select("id, lemma, meaning_vi").in("id", ids.slice(i, i + 100)).is("archived_at", null)) as never,
    );
    for (const r of rows) if (r.meaning_vi) out.push({ id: r.id, lemma: r.lemma, meaning: r.meaning_vi });
  }
  return out;
}

async function grammarPool(unit: number): Promise<GrammarEntry[]> {
  const wanted = refsOf(unit).grammar;
  if (!wanted.length) return [];
  const catalog = await grammarCatalog();
  const out = new Map<string, GrammarEntry>();
  for (const { topic, lesson } of wanted) {
    const topicRow = catalog.topics.find((t) => t.slug === topic);
    const lessons = catalog.lessons.filter((l) => l.topic_id === topicRow?.id && (!lesson || l.slug === lesson));
    for (const e of catalog.exercises) {
      const answer = e.answers[0] ? e.answers[0].toUpperCase().charCodeAt(0) - 65 : -1;
      if (e.type === "recognition" && e.options && answer >= 0 && answer < e.options.length && lessons.some((l) => l.id === e.lesson_id)) {
        out.set(e.id, { id: e.id, prompt: e.prompt, options: e.options, answer, explanation: e.explanation_vi });
      }
    }
  }
  return [...out.values()];
}

export type UnitExam = { id: string; unit: number; total: number; minutes: number; questions: ExamQuestion[] };

/** Starts an exam on the unit of the current day (only that unit can be skipped) with fresh questions. */
export async function startUnitExam(ctx: UserContext, unit: number): Promise<UnitExam> {
  const state = await loadDays(ctx);
  const current = currentDay(state.startDay, state.doneOn);
  if (current > ROAD_TOTAL_DAYS || dayOf(current)!.unit !== unit) throw new ConflictError("Only the unit you are learning can be skipped");
  const questions = buildExam(await vocabPool(unit), await grammarPool(unit), seededRandom(Date.now() ^ Math.floor(Math.random() * 2 ** 31)));
  if (questions.length < Math.min(15, EXAM_QUESTIONS)) throw new ConflictError("Not enough questions for this unit");
  const row = check<{ id: string }>(
    (await ctx.db.from("road_unit_exams").insert({ user_id: ctx.userId, program: "ielts", unit, questions: questions as never, total: questions.length }).select("id").single()) as never,
  );
  return { id: row.id, unit, total: questions.length, minutes: EXAM_MINUTES, questions };
}

export type UnitExamResult = ExamGrade & { unit: number; /** First day to learn next; `ROAD_TOTAL_DAYS + 1` when the road is done. */ current: number };

/** Grades the picks once; a pass saves the unit as done (the next day opens at once). */
export async function finishUnitExam(ctx: UserContext, id: string, picks: (number | null)[]): Promise<UnitExamResult> {
  const row = check<{ unit: number; questions: ExamQuestion[]; finished_at: string | null } | null>(
    (await ctx.db.from("road_unit_exams").select("unit, questions, finished_at").eq("id", id).maybeSingle()) as never,
  );
  if (!row) throw new NotFoundError("Exam not found");
  if (row.finished_at) throw new ConflictError("This exam is already graded");
  const grade = gradeExam(row.questions, picks);
  const saved = check<{ id: string }[]>(
    (await ctx.db.from("road_unit_exams").update({ score: grade.score, passed: grade.passed, finished_at: new Date().toISOString() }).eq("id", id).is("finished_at", null).select("id")) as never,
  );
  if (!saved.length) throw new ConflictError("This exam is already graded");
  const state = await loadDays(ctx);
  return { ...grade, unit: row.unit, current: currentDay(state.startDay, state.doneOn) };
}
