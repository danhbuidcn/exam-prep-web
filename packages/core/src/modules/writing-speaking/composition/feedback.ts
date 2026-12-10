import { askNow } from "../../../platform/ai/ai-jobs";
import type { UserContext } from "../../../platform/user-context";
import { awardXpOnce } from "../../progress";
import { sentenceCheck } from "../../vocabulary";
import type { FeedbackPorts } from "../application/feedback/feedback-ports";
import * as list from "../application/feedback/list";
import * as rewrite from "../application/feedback/rewrite";
import type { RewriteAi } from "../domain/feedback-history";
import { rewriteCheck } from "../infrastructure/ai-handlers";
import { supabaseFeedbackStore } from "../infrastructure/supabase-feedback-store";
import { supabaseGradingJobs } from "../infrastructure/supabase-grading-jobs";
import { supabasePromptCatalog } from "../infrastructure/supabase-prompt-catalog";

const rewriteAi: RewriteAi = {
  checkRewrite: (input, userId) => askNow(rewriteCheck, input, userId),
  checkSentence: (input, userId) => askNow(sentenceCheck, input, userId),
};

const feedbackPortsOf = (ctx: UserContext): FeedbackPorts => ({
  feedbacks: supabaseFeedbackStore(ctx.db),
  prompts: supabasePromptCatalog,
  jobs: supabaseGradingJobs(ctx.db),
  ai: rewriteAi,
  xp: { awardOnce: (kind, ref) => awardXpOnce(ctx, kind, ref) },
  userId: ctx.userId,
});

export const listFeedback = (ctx: UserContext, raw?: Record<string, string | undefined>) => list.listFeedback(feedbackPortsOf(ctx), raw);
export const listWsMistakes = (ctx: UserContext, raw?: Record<string, string | undefined>) =>
  list.listWsMistakes(feedbackPortsOf(ctx), raw);
export const rewriteCards = (ctx: UserContext, feedbackId: string) => rewrite.rewriteCards(feedbackPortsOf(ctx), feedbackId);
export const checkRewrite = (ctx: UserContext, feedbackId: string, key: string, input: { text: string; mode: "typed" | "spoken" }) =>
  rewrite.checkRewrite(feedbackPortsOf(ctx), feedbackId, key, input);
export const revealRewrite = (ctx: UserContext, feedbackId: string, key: string) =>
  rewrite.revealRewrite(feedbackPortsOf(ctx), feedbackId, key);
export const checkVocabCard = (ctx: UserContext, feedbackId: string, key: string, sentence: string) =>
  rewrite.checkVocabCard(feedbackPortsOf(ctx), feedbackId, key, sentence);
