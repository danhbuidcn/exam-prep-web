import { askNow } from "../../../platform/ai/ai-jobs";
import type { UserContext } from "../../../platform/user-context";
import * as tools from "../application/writing-tools";
import type { GradePastedInput, SampleBand } from "../domain/writing-tools";
import { gradeWriting } from "../infrastructure/ai-handlers";
import { sampleWriting } from "../infrastructure/ai-sample-writing";
import { supabaseGradingJobs } from "../infrastructure/supabase-grading-jobs";

const TOOL_TIMEOUT_MS = 90_000;

const toolsAi: tools.WritingToolsAi = {
  gradeWriting: (input, userId) => askNow(gradeWriting, input, userId, { timeoutMs: TOOL_TIMEOUT_MS }),
  sampleWriting: (input, userId) => askNow(sampleWriting, input, userId, { timeoutMs: TOOL_TIMEOUT_MS }),
};

const toolsPortsOf = (ctx: UserContext): tools.WritingToolsPorts => ({
  ai: toolsAi,
  jobs: supabaseGradingJobs(ctx.db),
  userId: ctx.userId,
});

export const gradePastedWriting = (ctx: UserContext, input: GradePastedInput) => tools.gradePastedWriting(toolsPortsOf(ctx), input);
export const sampleWritingFor = (ctx: UserContext, input: { prompt: string; band: SampleBand; idea: string }) =>
  tools.sampleWritingFor(toolsPortsOf(ctx), input);
