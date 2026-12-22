import { aiAvailable, askNow } from "../../platform/ai/ai-jobs";
import type { UserContext } from "../../platform/user-context";
import { awardXpOnce } from "../progress";
import { grammarCheck, grammarSentence } from "../vocabulary";
import * as answering from "./application/answer-grammar";
import * as mistakes from "./application/grammar-mistakes";
import * as overview from "./application/grammar-overview";
import type { GrammarPorts } from "./application/grammar-ports";
import * as gapCheck from "./application/run-gap-check";
import * as lessons from "./application/study-grammar-lesson";
import type { ExplainLang } from "./domain/grammar-repository";
import { supabaseGrammarContent } from "./infrastructure/supabase-grammar-content";
import {
  supabaseGrammarChecks,
  supabaseGrammarLearner,
  supabaseGrammarMistakes,
  supabaseGrammarProgress,
} from "./infrastructure/supabase-grammar-learner";

export { MAX_LESSON_CARD_MINUTES, buildGrammarCards, cardMinutes, type Card, type CardLesson } from "./domain/grammar-cards";
export { publicExercise, type ExerciseRow } from "./domain/grammar-catalog";
export { GRAMMAR_MISTAKE_LIST } from "./application/grammar-mistakes";
export { GRAMMAR_TOPIC_LIST } from "./application/grammar-overview";
export type { GrammarAnswerResult } from "./application/answer-grammar";
export { clearGrammarCache } from "./infrastructure/supabase-grammar-content";

const portsOf = (ctx: UserContext): GrammarPorts => ({
  content: supabaseGrammarContent(),
  progress: supabaseGrammarProgress(ctx.db),
  mistakes: supabaseGrammarMistakes(ctx.db),
  checks: supabaseGrammarChecks(ctx.db),
  learner: supabaseGrammarLearner(ctx.db),
  ai: {
    available: () => aiAvailable(ctx.userId),
    checkAnswer: async (input) => {
      const result = await askNow(grammarCheck, input, ctx.userId);
      return result.status === "done" ? result.result : null;
    },
  },
  xp: { awardCorrectOnce: (exerciseId) => awardXpOnce(ctx, "grammar_correct", exerciseId) },
  userId: ctx.userId,
  now: () => new Date(),
});

export const grammarCatalog = () => supabaseGrammarContent().catalog();
export const grammarOverview = (ctx: UserContext, raw?: Record<string, string | undefined>) => overview.grammarOverview(portsOf(ctx), raw);
export const nextGrammarLesson = (ctx: UserContext) => overview.nextGrammarLesson(portsOf(ctx));
export const nextGrammarLessonIn = (ctx: UserContext, topicSlugs: readonly string[]) =>
  overview.nextGrammarLessonIn(portsOf(ctx), topicSlugs);
export const grammarTopic = (ctx: UserContext, slug: string) => lessons.grammarTopic(portsOf(ctx), slug);
export const grammarLesson = (ctx: UserContext, topicSlug: string, lessonSlug: string) =>
  lessons.grammarLesson(portsOf(ctx), topicSlug, lessonSlug);
export const grammarExercises = (ctx: UserContext, lessonId: string) => lessons.grammarExercises(portsOf(ctx), lessonId);
export const setExplainLang = (ctx: UserContext, lang: ExplainLang) => lessons.setExplainLang(portsOf(ctx), lang);
export const checkGrammarSentence = async (ctx: UserContext, lessonId: string, sentence: string) =>
  askNow(grammarSentence, await lessons.sentenceCheckRequest(portsOf(ctx), lessonId, sentence), ctx.userId);
export const answerGrammar = (ctx: UserContext, input: answering.GrammarAnswerInput) => answering.answerGrammar(portsOf(ctx), input);
export const resetGrammarLesson = (ctx: UserContext, lessonId: string) => answering.resetGrammarLesson(portsOf(ctx), lessonId);
export const grammarMistakes = (ctx: UserContext) => mistakes.grammarMistakes(portsOf(ctx));
export const grammarMistakePage = (ctx: UserContext, raw: Record<string, string | undefined>) =>
  mistakes.grammarMistakePage(portsOf(ctx), raw);
export const startGrammarCheck = (ctx: UserContext, options?: { restart?: boolean }) => gapCheck.startGrammarCheck(portsOf(ctx), options);
export const answerGrammarCheck = (ctx: UserContext, id: string, exerciseRef: string, choice: number | null) =>
  gapCheck.answerGrammarCheck(portsOf(ctx), id, exerciseRef, choice);
export const continueGrammarCheck = (ctx: UserContext, id: string, goOn: boolean) => gapCheck.continueGrammarCheck(portsOf(ctx), id, goOn);
export const grammarCheckResult = (ctx: UserContext, id: string) => gapCheck.grammarCheckResult(portsOf(ctx), id);
