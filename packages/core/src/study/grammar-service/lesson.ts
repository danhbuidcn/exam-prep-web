import { aiAvailable, askNow } from "../../ai/jobs";
import { contentDb } from "../../content/client";
import { NotFoundError } from "../../errors";
import { awardXpOnce } from "../../progress/service";
import type { UserContext } from "../../user-context";
import { grammarCheck, grammarSentence } from "../ai-handlers";
import { gradeGrammarAnswer } from "../answers";
import { check } from "../../db/check";
import { Catalog, ExerciseRow, Lesson, Topic, grammarCatalog, myProgress, orderedLessons, practiceOf } from "./catalog";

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

export function findLesson(c: Catalog, topicSlug: string, lessonSlug: string): Lesson {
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

export async function grade(ctx: UserContext, e: ExerciseRow, answer: string, alreadyCorrect: boolean, retry: boolean) {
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

export async function checkGrammarSentence(ctx: UserContext, lessonId: string, sentence: string) {
  const c = await grammarCatalog();
  const lesson = c.lessons.find((l) => l.id === lessonId);
  if (!lesson) throw new NotFoundError("Lesson not found");
  return askNow(grammarSentence, { focus: `${lesson.name_en}: ${lesson.focus ?? ""}`, sentence: sentence.trim().slice(0, 400) }, ctx.userId);
}
