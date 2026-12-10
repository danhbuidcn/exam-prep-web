import type { UserContext } from "../../../platform/user-context";
import { awardXpOnce } from "../../progress";
import { aiQuota as quotaOf } from "../application/grading";
import * as writingList from "../application/writing/list";
import * as writingResults from "../application/writing/result";
import * as writingTaking from "../application/writing/taking";
import type { WritingPorts } from "../application/writing/writing-ports";
import { supabaseFeedbackLedger, supabaseGradingJobs } from "../infrastructure/supabase-grading-jobs";
import { supabasePromptCatalog } from "../infrastructure/supabase-prompt-catalog";
import { supabaseWriting } from "../infrastructure/supabase-writing";

const writingPortsOf = (ctx: UserContext): WritingPorts => ({
  writing: supabaseWriting(ctx.db),
  prompts: supabasePromptCatalog,
  jobs: supabaseGradingJobs(ctx.db),
  feedback: supabaseFeedbackLedger(),
  xp: { awardSubmitOnce: (ref) => awardXpOnce(ctx, "writing_submit", ref) },
  userId: ctx.userId,
  now: () => new Date(),
});

export const listWriting = (ctx: UserContext, module: "academic" | "general", raw?: Record<string, string | undefined>) =>
  writingList.listWriting(writingPortsOf(ctx), module, raw);
export const startWriting = (ctx: UserContext, input: { testId: string; tasks: number[] }) =>
  writingTaking.startWriting(writingPortsOf(ctx), input);
export const writingForTaking = (ctx: UserContext, attemptId: string) => writingTaking.writingForTaking(writingPortsOf(ctx), attemptId);
export const saveWritingDraft = (ctx: UserContext, attemptId: string, input: { task: number; text: string; elapsedSeconds: number }) =>
  writingTaking.saveWritingDraft(writingPortsOf(ctx), attemptId, input);
export const submitWriting = (ctx: UserContext, attemptId: string, input: { texts: Record<string, string>; elapsedSeconds: number }) =>
  writingTaking.submitWriting(writingPortsOf(ctx), attemptId, input);
export const writingResult = (ctx: UserContext, attemptId: string) => writingResults.writingResult(writingPortsOf(ctx), attemptId);
export const refreshWriting = (ctx: UserContext, attemptId: string) => writingResults.refreshWriting(writingPortsOf(ctx), attemptId);
export const regradeWriting = (ctx: UserContext, attemptId: string, task: number) =>
  writingResults.regradeWriting(writingPortsOf(ctx), attemptId, task);
export const discardWriting = (ctx: UserContext, attemptId: string) => writingResults.discardWriting(writingPortsOf(ctx), attemptId);

export const aiQuota = (ctx: UserContext) => quotaOf(supabaseGradingJobs(ctx.db), ctx.userId);
