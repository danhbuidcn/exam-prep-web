// S3 F4–F6: grammar lessons, practice, mistakes, gap check.
import { listOf, type ListSpec } from "@exam-prep/shared";
import { aiAvailable, askNow } from "../ai/jobs";
import { contentDb } from "../content/client";
import { ConflictError, NotFoundError } from "../errors";
import { awardXpOnce } from "../progress/service";
import type { UserContext } from "../user-context";
import { grammarCheck, grammarSentence } from "./ai-handlers";
import { gradeGrammarAnswer } from "./answers";
import { GRAMMAR_TIERS, nextTier, passesTier, startTier, type GrammarTier } from "./session";

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

type Tier = { id: string; code: GrammarTier; name_en: string; name_vi: string; band_label: string | null; sort_order: number };
type Topic = { id: string; tier_id: string; slug: string; name_en: string; name_vi: string; band_chip: string | null; skills: string[]; sort_order: number };
type Lesson = {
  id: string; version: number; topic_id: string | null; tier_id: string | null; slug: string; name_en: string; name_vi: string;
  kind: "lesson" | "set"; focus: string | null; set_lesson_ids: string[]; status: string; sort_order: number;
};
export type ExerciseRow = {
  id: string; lesson_id: string; sort_order: number; type: "recognition" | "fill" | "correct" | "transform"; prompt: string;
  options: string[] | null; answers: string[]; already_correct: boolean; explanation_vi: string | null; explanation_en: string | null; use_in_check: boolean;
};

interface Catalog {
  tiers: Tier[];
  topics: Topic[];
  lessons: Lesson[];
  exercises: ExerciseRow[];
  loadedAt: number;
}

let cache: Catalog | null = null;
const TTL = 10 * 60 * 1000;

async function pageAll<T>(table: string, columns: string, order: string): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    const page = check<T[]>(await contentDb().from(table).select(columns).is("archived_at", null).order(order).order("id").range(from, from + 999) as never);
    out.push(...page);
    if (page.length < 1000) return out;
  }
}

/** Whole grammar catalogue (small: ~60 lessons, ~1,500 exercises), cached 10 minutes. */
export async function grammarCatalog(): Promise<Catalog> {
  if (cache && Date.now() - cache.loadedAt < TTL) return cache;
  const [tiers, topics, lessons, exercises] = await Promise.all([
    pageAll<Tier>("grammar_tiers", "id, code, name_en, name_vi, band_label, sort_order", "sort_order"),
    pageAll<Topic>("grammar_topics", "id, tier_id, slug, name_en, name_vi, band_chip, skills, sort_order", "sort_order"),
    pageAll<Lesson>("grammar_lessons", "id, version, topic_id, tier_id, slug, name_en, name_vi, kind, focus, set_lesson_ids, status, sort_order", "sort_order"),
    pageAll<ExerciseRow>("grammar_exercises", "id, lesson_id, sort_order, type, prompt, options, answers, already_correct, explanation_vi, explanation_en, use_in_check", "sort_order"),
  ]);
  cache = { tiers, topics, lessons, exercises, loadedAt: Date.now() };
  return cache;
}

export function clearGrammarCache() {
  cache = null;
}

/** Lessons in study order: tier → topic → lesson. */
function orderedLessons(c: Catalog): Lesson[] {
  const tierOrder = new Map(c.tiers.map((t) => [t.id, t.sort_order]));
  const topicOf = new Map(c.topics.map((t) => [t.id, t]));
  return c.lessons
    .filter((l) => l.kind === "lesson" && l.status === "ready")
    .sort((a, b) => {
      const ta = topicOf.get(a.topic_id!)!;
      const tb = topicOf.get(b.topic_id!)!;
      return (tierOrder.get(ta.tier_id)! - tierOrder.get(tb.tier_id)!) || ta.sort_order - tb.sort_order || a.sort_order - b.sort_order;
    });
}

const practiceOf = (c: Catalog, lessonId: string) => c.exercises.filter((e) => e.lesson_id === lessonId && !e.use_in_check).sort((a, b) => a.sort_order - b.sort_order);

type Progress = { lesson_ref: string; current_index: number; answers: Record<string, string>; correct_count: number; completed_at: string | null };

async function myProgress(ctx: UserContext): Promise<Map<string, Progress>> {
  const rows = check<Progress[]>(await ctx.db.from("grammar_progress").select("lesson_ref, current_index, answers, correct_count, completed_at"));
  return new Map(rows.map((r) => [r.lesson_ref, r]));
}

type CheckRow = { id: string; start_tier: string; reached_tier: string | null; answers: { exerciseRef: string; choice: number | null; correct: boolean }[]; finished_at: string | null; created_at: string };

async function latestCheck(ctx: UserContext, finishedOnly = false): Promise<CheckRow | null> {
  let q = ctx.db.from("grammar_checks").select("id, start_tier, reached_tier, answers, finished_at, created_at").order("created_at", { ascending: false }).limit(1);
  if (finishedOnly) q = q.not("finished_at", "is", null);
  return check<CheckRow[]>(await q as never)[0] ?? null;
}

/** lessonId → correct in the latest finished gap check (missing = not checked). */
function checkResults(c: Catalog, row: CheckRow | null): Map<string, boolean> {
  const out = new Map<string, boolean>();
  if (!row) return out;
  const lessonOf = new Map(c.exercises.filter((e) => e.use_in_check).map((e) => [e.id, e.lesson_id]));
  for (const a of row.answers) {
    const lesson = lessonOf.get(a.exerciseRef);
    if (lesson) out.set(lesson, a.correct);
  }
  return out;
}

// ---- Overview (F4 grammar page) ----

/** L8 topic list: by tier then course order (the order of the tiers and of the topics inside them). All topics in one page (the page groups them by tier). */
export const GRAMMAR_TOPIC_LIST: ListSpec<{ name_en: string; name_vi: string; tier: string; skills: readonly string[] }> = {
  mode: "page",
  size: 100,
  text: (topic) => `${topic.name_en} ${topic.name_vi}`,
  filters: { tier: (topic) => topic.tier, skill: (topic) => topic.skills },
};

export async function grammarOverview(ctx: UserContext, raw: Record<string, string | undefined> = {}) {
  const c = await grammarCatalog();
  const progress = await myProgress(ctx);
  const lastCheck = await latestCheck(ctx, true);
  const checked = checkResults(c, lastCheck);
  const lessons = orderedLessons(c);
  const done = (id: string) => Boolean(progress.get(id)?.completed_at);
  const mistakes = check<{ id: string }[]>(await ctx.db.from("grammar_mistakes").select("id").is("resolved_at", null));

  let next: { kind: "check" } | { kind: "lesson"; lessonId: string } | { kind: "allDone" } = { kind: "check" };
  if (lastCheck) {
    const gap = lessons.find((l) => checked.get(l.id) === false && !done(l.id));
    const todo = gap ?? lessons.find((l) => !done(l.id));
    next = todo ? { kind: "lesson", lessonId: todo.id } : { kind: "allDone" };
  }
  const nextLesson = next.kind === "lesson" ? lessons.find((l) => l.id === (next as { lessonId: string }).lessonId)! : null;
  const nextTopic = nextLesson ? c.topics.find((t) => t.id === nextLesson.topic_id)! : null;
  const currentTierId = nextTopic?.tier_id ?? c.tiers.find((t) => t.code === "a1a2")?.id;

  const tiers = c.tiers.map((tier) => {
    const topics = c.topics.filter((t) => t.tier_id === tier.id).map((topic) => {
      const own = lessons.filter((l) => l.topic_id === topic.id);
      return {
        ...topic,
        lessons: own.length,
        done: own.filter((l) => done(l.id)).length,
        mastered: own.length > 0 && own.every((l) => checked.get(l.id) === true),
      };
    });
    const sets = c.lessons.filter((l) => l.kind === "set" && l.tier_id === tier.id).map((s) => ({
      id: s.id, slug: s.slug, name_en: s.name_en, name_vi: s.name_vi, questions: practiceOf(c, s.id).length,
      done: done(s.id),
    }));
    return { ...tier, topics, sets, current: tier.id === currentTierId };
  });
  const list = listOf(
    tiers.flatMap((tier) => tier.topics.map((topic) => ({ ...topic, tier: tier.code }))),
    raw,
    GRAMMAR_TOPIC_LIST,
  );
  return {
    list,
    lastCheckId: lastCheck?.id ?? null,
    totalLessons: lessons.length,
    doneLessons: lessons.filter((l) => done(l.id)).length,
    mistakes: mistakes.length,
    next: nextLesson && nextTopic
      ? { kind: "lesson" as const, topicSlug: nextTopic.slug, topicEn: nextTopic.name_en, topicVi: nextTopic.name_vi, lessonSlug: nextLesson.slug, lessonEn: nextLesson.name_en, lessonVi: nextLesson.name_vi, at: progress.get(nextLesson.id)?.current_index ?? 0, questions: practiceOf(c, nextLesson.id).length }
      : next,
    tiers,
  };
}

/** The lesson the learning road (F11) sends to: gaps found by the gap check first, else the first open lesson in study order. */
export async function nextGrammarLesson(ctx: UserContext): Promise<{ topicSlug: string; lessonSlug: string } | null> {
  const c = await grammarCatalog();
  const [progress, lastCheck] = await Promise.all([myProgress(ctx), latestCheck(ctx, true)]);
  const checked = checkResults(c, lastCheck);
  const lessons = orderedLessons(c);
  const done = (id: string) => Boolean(progress.get(id)?.completed_at);
  const lesson = lessons.find((l) => checked.get(l.id) === false && !done(l.id)) ?? lessons.find((l) => !done(l.id));
  const topic = lesson ? c.topics.find((t) => t.id === lesson.topic_id) : null;
  return lesson && topic ? { topicSlug: topic.slug, lessonSlug: lesson.slug } : null;
}

/**
 * F11 foundation units: the first lesson not done of the first topic in `topicSlugs` that has lessons
 * (all done → its first lesson, to practise again). No such topic → null (the caller falls back).
 */
export async function nextGrammarLessonIn(ctx: UserContext, topicSlugs: readonly string[]): Promise<{ topicSlug: string; lessonSlug: string } | null> {
  const c = await grammarCatalog();
  const lessons = orderedLessons(c);
  const progress = await myProgress(ctx);
  for (const slug of topicSlugs) {
    const topic = c.topics.find((t) => t.slug === slug);
    const own = topic ? lessons.filter((l) => l.topic_id === topic.id) : [];
    if (!topic || !own.length) continue;
    const lesson = own.find((l) => !progress.get(l.id)?.completed_at) ?? own[0];
    return { topicSlug: topic.slug, lessonSlug: lesson.slug };
  }
  return null;
}

// ---- Topic + lesson pages ----

export async function grammarTopic(ctx: UserContext, slug: string) {
  const c = await grammarCatalog();
  const topic = c.topics.find((t) => t.slug === slug);
  if (!topic) throw new NotFoundError("Topic not found");
  const tier = c.tiers.find((t) => t.id === topic.tier_id)!;
  const progress = await myProgress(ctx);
  const lessons = c.lessons.filter((l) => l.topic_id === topic.id).sort((a, b) => a.sort_order - b.sort_order).map((l) => {
    const p = progress.get(l.id);
    return { id: l.id, slug: l.slug, name_en: l.name_en, name_vi: l.name_vi, focus: l.focus, status: l.status, questions: practiceOf(c, l.id).length, at: p?.current_index ?? 0, done: Boolean(p?.completed_at), correct: p?.correct_count ?? 0 };
  });
  return { topic, tier: { code: tier.code, name_en: tier.name_en, name_vi: tier.name_vi, band_label: tier.band_label }, lessons };
}

function findLesson(c: Catalog, topicSlug: string, lessonSlug: string): Lesson {
  if (topicSlug === "sets") {
    const set = c.lessons.find((l) => l.kind === "set" && l.id === lessonSlug);
    if (set) return set;
  }
  const topic = c.topics.find((t) => t.slug === topicSlug);
  const lesson = topic && c.lessons.find((l) => l.topic_id === topic.id && l.slug === lessonSlug);
  if (!lesson) throw new NotFoundError("Lesson not found");
  return lesson;
}

/** Lesson text (both languages), progress, explanation language, and the next lesson in order. */
export async function grammarLesson(ctx: UserContext, topicSlug: string, lessonSlug: string) {
  const c = await grammarCatalog();
  const lesson = findLesson(c, topicSlug, lessonSlug);
  const text = check<{ content_vi: string | null; content_en: string | null; high_band_examples: string[] }>(
    await contentDb().from("grammar_lessons").select("content_vi, content_en, high_band_examples").eq("id", lesson.id).eq("version", lesson.version).single(),
  );
  const lang = check<{ grammar_explain_lang: "vi" | "en" }>(await ctx.db.from("user_settings").select("grammar_explain_lang").eq("user_id", ctx.userId).single());
  const p = (await myProgress(ctx)).get(lesson.id);
  const ordered = orderedLessons(c);
  const i = ordered.findIndex((l) => l.id === lesson.id);
  const next = i >= 0 ? ordered[i + 1] : undefined;
  const nextTopic = next && c.topics.find((t) => t.id === next.topic_id);
  const topic = c.topics.find((t) => t.id === lesson.topic_id);
  return {
    id: lesson.id, kind: lesson.kind, slug: lesson.slug, name_en: lesson.name_en, name_vi: lesson.name_vi, focus: lesson.focus,
    topic: topic ? { slug: topic.slug, name_en: topic.name_en, name_vi: topic.name_vi } : null,
    ...text, explainLang: lang.grammar_explain_lang, aiAvailable: aiAvailable(),
    questions: practiceOf(c, lesson.id).length,
    progress: { at: p?.current_index ?? 0, done: Boolean(p?.completed_at), correct: p?.correct_count ?? 0, answers: p?.answers ?? {} },
    next: next && nextTopic ? { topicSlug: nextTopic.slug, lessonSlug: next.slug, name_en: next.name_en, name_vi: next.name_vi } : null,
  };
}

export async function setExplainLang(ctx: UserContext, lang: "vi" | "en") {
  check(await ctx.db.from("user_settings").update({ grammar_explain_lang: lang }).eq("user_id", ctx.userId));
}

/** Practice questions. Answers and explanations only for questions already answered (or `reveal` after finishing). */
export async function grammarExercises(ctx: UserContext, lessonId: string) {
  const c = await grammarCatalog();
  const p = (await myProgress(ctx)).get(lessonId);
  const answered = p?.answers ?? {};
  return practiceOf(c, lessonId).map((e) => publicExercise(e, e.id in answered || Boolean(p?.completed_at)));
}

export function publicExercise(e: ExerciseRow, reveal: boolean) {
  return {
    id: e.id, type: e.type, prompt: e.prompt, options: e.options,
    ...(reveal ? { answers: e.answers, alreadyCorrect: e.already_correct, explanationVi: e.explanation_vi, explanationEn: e.explanation_en } : {}),
  };
}

export type GrammarAnswerResult = {
  verdict: "correct" | "wrong" | "typo";
  answers: string[];
  alreadyCorrect: boolean;
  explanationVi: string | null;
  explanationEn: string | null;
  aiNoteVi?: string;
  xp: number;
};

async function grade(ctx: UserContext, e: ExerciseRow, answer: string, alreadyCorrect: boolean, retry: boolean) {
  if (e.type === "recognition") return { verdict: answer.trim().toUpperCase() === e.answers[0] ? "correct" : "wrong" } as const;
  if (e.type === "correct" && alreadyCorrect) return { verdict: e.already_correct ? "correct" : "wrong" } as const;
  const verdict = gradeGrammarAnswer(answer, e.answers);
  if (verdict === "correct") return { verdict } as const;
  if (verdict === "typo" && !retry) return { verdict } as const;
  if (verdict === "typo") return { verdict: "wrong" } as const;
  if (e.type === "correct" && e.already_correct) return { verdict: "wrong" } as const;
  const ai = await askNow(grammarCheck, { prompt: e.prompt, answer: answer.trim().slice(0, 300), accepted: e.answers }, ctx.userId);
  if (ai.status === "done") return { verdict: ai.result.correct ? "correct" : "wrong", aiNoteVi: ai.result.noteVi } as const;
  return { verdict: "wrong" } as const;
}

/**
 * One practice answer (lesson, set, or "mistakes" mode).
 * Correct → +10 XP the first time this question is ever correct. Wrong → saved in mistakes.
 * `retry`: second try after a spelling slip; a slip again counts as wrong.
 */
export async function answerGrammar(
  ctx: UserContext,
  input: { lessonId: string; exerciseId: string; answer: string; alreadyCorrect?: boolean; retry?: boolean; fromMistakes?: boolean },
): Promise<GrammarAnswerResult> {
  const c = await grammarCatalog();
  const e = c.exercises.find((x) => x.id === input.exerciseId && x.lesson_id === input.lessonId && !x.use_in_check);
  if (!e) throw new NotFoundError("Exercise not found");
  const shown = input.alreadyCorrect ? "__ok__" : input.answer;
  const g = await grade(ctx, e, input.answer, Boolean(input.alreadyCorrect), Boolean(input.retry));
  const base = { answers: e.answers, alreadyCorrect: e.already_correct, explanationVi: e.explanation_vi, explanationEn: e.explanation_en, aiNoteVi: "aiNoteVi" in g ? g.aiNoteVi : undefined };
  if (g.verdict === "typo") return { verdict: "typo", answers: [], alreadyCorrect: false, explanationVi: null, explanationEn: null, xp: 0 };

  let xp = 0;
  if (g.verdict === "correct") {
    if (await awardXpOnce(ctx, "grammar_correct", e.id)) xp = 10;
    if (input.fromMistakes) check(await ctx.db.from("grammar_mistakes").update({ resolved_at: new Date().toISOString() }).eq("exercise_ref", e.id));
  } else {
    const old = check<{ id: string; wrong_count: number } | null>(await ctx.db.from("grammar_mistakes").select("id, wrong_count").eq("exercise_ref", e.id).maybeSingle());
    if (old) check(await ctx.db.from("grammar_mistakes").update({ user_answer: shown, wrong_count: old.wrong_count + 1, resolved_at: null }).eq("id", old.id));
    else check(await ctx.db.from("grammar_mistakes").insert({ user_id: ctx.userId, exercise_ref: e.id, lesson_ref: e.lesson_id, user_answer: shown }));
  }

  if (!input.fromMistakes) {
    const list = practiceOf(c, e.lesson_id);
    const p = (await myProgress(ctx)).get(e.lesson_id);
    const answers = { ...(p?.answers ?? {}) };
    const first = !(e.id in answers);
    answers[e.id] = g.verdict === "correct" ? `+${shown}` : `-${shown}`;
    const correctCount = Object.values(answers).filter((a) => a.startsWith("+")).length;
    const index = Math.max(p?.current_index ?? 0, list.findIndex((x) => x.id === e.id) + 1);
    const complete = list.every((x) => x.id in answers);
    if (first || !p?.completed_at) {
      const version = c.lessons.find((l) => l.id === e.lesson_id)!.version;
      check(
        await ctx.db.from("grammar_progress").upsert(
          {
            user_id: ctx.userId, lesson_ref: e.lesson_id, content_version: version, answers, correct_count: correctCount,
            current_index: Math.min(index, list.length), completed_at: complete ? (p?.completed_at ?? new Date().toISOString()) : null,
          },
          { onConflict: "user_id,lesson_ref" },
        ),
      );
    }
  }
  return { verdict: g.verdict, ...base, xp };
}

/** "Làm lại": clears the answers of a lesson (XP already earned stays). */
export async function resetGrammarLesson(ctx: UserContext, lessonId: string) {
  check(await ctx.db.from("grammar_progress").delete().eq("lesson_ref", lessonId));
}

// ---- Mistakes (F6) ----

export async function grammarMistakes(ctx: UserContext) {
  const c = await grammarCatalog();
  const rows = check<{ exercise_ref: string; lesson_ref: string; user_answer: string; wrong_count: number; created_at: string }[]>(
    await ctx.db.from("grammar_mistakes").select("exercise_ref, lesson_ref, user_answer, wrong_count, created_at").is("resolved_at", null).order("created_at", { ascending: false }),
  );
  return rows.flatMap((r) => {
    const e = c.exercises.find((x) => x.id === r.exercise_ref);
    const lesson = c.lessons.find((l) => l.id === r.lesson_ref);
    if (!e || !lesson) return [];
    const topic = c.topics.find((t) => t.id === lesson.topic_id);
    return [{
      exercise: publicExercise(e, true), lessonId: lesson.id, lessonSlug: lesson.slug, lessonEn: lesson.name_en, lessonVi: lesson.name_vi, lessonKind: lesson.kind,
      topicSlug: topic?.slug ?? null, topicEn: topic?.name_en ?? null, topicVi: topic?.name_vi ?? null,
      userAnswer: r.user_answer, wrongCount: r.wrong_count,
    }];
  });
}

type GrammarMistake = Awaited<ReturnType<typeof grammarMistakes>>[number];

/** L7: newest first, search over the question, topic and lesson names, filter by topic ("sets" = mixed review sets), "Xem thêm" by offset. */
export const GRAMMAR_MISTAKE_LIST: ListSpec<GrammarMistake> = {
  mode: "more",
  size: 30,
  text: (m) => `${m.exercise.prompt} ${m.topicEn ?? ""} ${m.topicVi ?? ""} ${m.lessonEn} ${m.lessonVi}`,
  filters: { topic: (m) => m.topicSlug ?? "sets" },
};

export async function grammarMistakePage(ctx: UserContext, raw: Record<string, string | undefined>) {
  const all = await grammarMistakes(ctx);
  const topics = new Map<string, { slug: string; en: string; vi: string }>();
  const lessonCounts: Record<string, number> = {};
  for (const m of all) {
    const slug = m.topicSlug ?? "sets";
    if (!topics.has(slug)) topics.set(slug, { slug, en: m.topicEn ?? m.lessonEn, vi: m.topicVi ?? m.lessonVi });
    lessonCounts[m.lessonId] = (lessonCounts[m.lessonId] ?? 0) + 1;
  }
  return { ...listOf(all, raw, GRAMMAR_MISTAKE_LIST), totalAll: all.length, lessonCounts, topics: [...topics.values()] };
}

// ---- Gap check (F5) ----

function checkQuestions(c: Catalog, tier: GrammarTier) {
  const tierId = c.tiers.find((t) => t.code === tier)?.id;
  const lessons = orderedLessons(c).filter((l) => c.topics.find((t) => t.id === l.topic_id)?.tier_id === tierId);
  return lessons.flatMap((l) => {
    const q = c.exercises.find((e) => e.lesson_id === l.id && e.use_in_check);
    const topic = c.topics.find((t) => t.id === l.topic_id)!;
    return q ? [{ id: q.id, prompt: q.prompt, options: q.options ?? [], lessonId: l.id, topicEn: topic.name_en, topicVi: topic.name_vi }] : [];
  });
}

/** Tiers that have questions, from the start tier up. */
function tiersWithQuestions(c: Catalog) {
  return GRAMMAR_TIERS.filter((t) => checkQuestions(c, t).length > 0);
}

/** Open (unfinished) check, or a new one starting at the tier for the learner's band. */
export async function startGrammarCheck(ctx: UserContext, opts: { restart?: boolean } = {}) {
  const c = await grammarCatalog();
  const open = await latestCheck(ctx);
  if (open && !open.finished_at && !opts.restart) return checkState(c, open);
  if (open && !open.finished_at) check(await ctx.db.from("grammar_checks").update({ finished_at: new Date().toISOString() }).eq("id", open.id));
  const profile = check<{ current_band: number | null } | null>(await ctx.db.from("ielts_profiles").select("current_band").eq("user_id", ctx.userId).maybeSingle());
  const tier = startTier(profile?.current_band ?? null);
  const row = check<CheckRow>(
    await ctx.db.from("grammar_checks").insert({ user_id: ctx.userId, start_tier: tier, reached_tier: tier, answers: [] }).select("id, start_tier, reached_tier, answers, finished_at, created_at").single() as never,
  );
  return checkState(c, row);
}

function checkState(c: Catalog, row: CheckRow) {
  const tier = (row.reached_tier ?? row.start_tier) as GrammarTier;
  const questions = checkQuestions(c, tier);
  const answered = new Set(row.answers.map((a) => a.exerciseRef));
  const tierAnswers = row.answers.filter((a) => questions.some((q) => q.id === a.exerciseRef));
  const correct = tierAnswers.filter((a) => a.correct).length;
  const tierDone = questions.every((q) => answered.has(q.id));
  const following = nextTier(tier);
  const canContinue = tierDone && passesTier(correct, questions.length) && following !== null && checkQuestions(c, following).length > 0;
  return {
    id: row.id, tier, tiers: tiersWithQuestions(c), finished: Boolean(row.finished_at),
    questions: questions.map(({ lessonId: _l, ...q }) => q),
    answered: tierAnswers.length, correct, tierDone, canContinue,
  };
}

async function ownCheck(ctx: UserContext, id: string): Promise<CheckRow> {
  const row = check<CheckRow | null>(await ctx.db.from("grammar_checks").select("id, start_tier, reached_tier, answers, finished_at, created_at").eq("id", id).maybeSingle() as never);
  if (!row) throw new NotFoundError("Check not found");
  return row;
}

/** One answer; `choice` null = "Tôi không biết" (counts as a gap). Saved right away. Finishes when the tier fails. */
export async function answerGrammarCheck(ctx: UserContext, id: string, exerciseRef: string, choice: number | null) {
  const c = await grammarCatalog();
  const row = await ownCheck(ctx, id);
  if (row.finished_at) throw new ConflictError("Check already finished");
  const e = c.exercises.find((x) => x.id === exerciseRef && x.use_in_check);
  if (!e) throw new NotFoundError("Question not found");
  const correct = choice !== null && "ABCD"[choice] === e.answers[0];
  const answers = [...row.answers.filter((a) => a.exerciseRef !== exerciseRef), { exerciseRef, choice, correct }];
  const next = { ...row, answers };
  const state = checkState(c, next);
  const finish = state.tierDone && !state.canContinue;
  check(await ctx.db.from("grammar_checks").update({ answers, ...(finish ? { finished_at: new Date().toISOString() } : {}) }).eq("id", id));
  return checkState(c, { ...next, finished_at: finish ? new Date().toISOString() : null });
}

/** After a passed tier: go on to the next tier, or stop and see the map. */
export async function continueGrammarCheck(ctx: UserContext, id: string, goOn: boolean) {
  const c = await grammarCatalog();
  const row = await ownCheck(ctx, id);
  const state = checkState(c, row);
  if (goOn && state.canContinue) {
    const tier = nextTier(state.tier)!;
    check(await ctx.db.from("grammar_checks").update({ reached_tier: tier }).eq("id", id));
    return checkState(c, { ...row, reached_tier: tier });
  }
  check(await ctx.db.from("grammar_checks").update({ finished_at: row.finished_at ?? new Date().toISOString() }).eq("id", id));
  return checkState(c, { ...row, finished_at: new Date().toISOString() });
}

/** The map: per topic, dots for each lesson (true / false / null = not checked), first gap. */
export async function grammarCheckResult(ctx: UserContext, id: string) {
  const c = await grammarCatalog();
  const row = await ownCheck(ctx, id);
  const results = checkResults(c, row);
  const lessons = orderedLessons(c);
  const topics = c.topics
    .map((t) => ({ slug: t.slug, name_en: t.name_en, name_vi: t.name_vi, tierId: t.tier_id, dots: lessons.filter((l) => l.topic_id === t.id).map((l) => results.get(l.id) ?? null) }))
    .filter((t) => t.dots.some((d) => d !== null));
  const firstGap = lessons.find((l) => results.get(l.id) === false);
  const gapTopic = firstGap && c.topics.find((t) => t.id === firstGap.topic_id)!;
  const lessonOf = new Map(c.exercises.filter((e) => e.use_in_check).map((e) => [e.id, e]));
  return {
    id: row.id, startTier: row.start_tier, reachedTier: row.reached_tier,
    correct: row.answers.filter((a) => a.correct).length, total: row.answers.length,
    toFix: [...results.values()].filter((v) => !v).length,
    mastered: topics.filter((t) => t.dots.length > 0 && t.dots.every((d) => d === true)).length,
    start: firstGap && gapTopic ? { topicSlug: gapTopic.slug, topicEn: gapTopic.name_en, topicVi: gapTopic.name_vi, lessonSlug: firstGap.slug, lessonEn: firstGap.name_en, lessonVi: firstGap.name_vi } : null,
    topics: topics.map(({ tierId: _t, ...t }) => t),
    answers: row.answers.map((a) => {
      const e = lessonOf.get(a.exerciseRef);
      return { prompt: e?.prompt ?? "", options: e?.options ?? [], choice: a.choice, answer: e ? "ABCD".indexOf(e.answers[0]) : -1, correct: a.correct };
    }),
  };
}

/** "Viết câu của bạn": AI lists mistakes, no XP. */
export async function checkGrammarSentence(ctx: UserContext, lessonId: string, sentence: string) {
  const c = await grammarCatalog();
  const lesson = c.lessons.find((l) => l.id === lessonId);
  if (!lesson) throw new NotFoundError("Lesson not found");
  return askNow(grammarSentence, { focus: `${lesson.name_en}: ${lesson.focus ?? ""}`, sentence: sentence.trim().slice(0, 400) }, ctx.userId);
}
