import { ConflictError, NotFoundError } from "../../errors";
import type { UserContext } from "../../user-context";
import { GRAMMAR_TIERS, nextTier, passesTier, startTier, type GrammarTier } from "../session";
import { check } from "../../db/check";
import { Catalog, CheckRow, checkResults, grammarCatalog, latestCheck, orderedLessons } from "./catalog";

export function checkQuestions(c: Catalog, tier: GrammarTier) {
  const tierId = c.tiers.find((t) => t.code === tier)?.id;
  const lessons = orderedLessons(c).filter((l) => c.topics.find((t) => t.id === l.topic_id)?.tier_id === tierId);
  return lessons.flatMap((l) => {
    const q = c.exercises.find((e) => e.lesson_id === l.id && e.use_in_check);
    const topic = c.topics.find((t) => t.id === l.topic_id)!;
    return q ? [{ id: q.id, prompt: q.prompt, options: q.options ?? [], lessonId: l.id, topicEn: topic.name_en, topicVi: topic.name_vi }] : [];
  });
}

/** Tiers that have questions, from the start tier up. */
export function tiersWithQuestions(c: Catalog) {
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

export function checkState(c: Catalog, row: CheckRow) {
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

export async function ownCheck(ctx: UserContext, id: string): Promise<CheckRow> {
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
