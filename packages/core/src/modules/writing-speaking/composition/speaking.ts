import type { UserContext } from "../../../platform/user-context";
import { awardXpOnce } from "../../progress";
import * as answers from "../application/speaking/answers";
import * as impromptu from "../application/speaking/impromptu";
import * as list from "../application/speaking/list";
import * as result from "../application/speaking/result";
import type { SpeakingPorts } from "../application/speaking/speaking-ports";
import * as transcribe from "../application/speaking/transcribe";
import { supabaseAudioStorage } from "../infrastructure/supabase-audio-storage";
import { supabaseFeedbackLedger, supabaseGradingJobs } from "../infrastructure/supabase-grading-jobs";
import { supabasePromptCatalog } from "../infrastructure/supabase-prompt-catalog";
import { supabaseSpeaking } from "../infrastructure/supabase-speaking";
import { getTranscriber } from "../infrastructure/speech";

const speakingPortsOf = (ctx: UserContext): SpeakingPorts => ({
  speaking: supabaseSpeaking(ctx.db),
  audio: supabaseAudioStorage,
  transcriber: getTranscriber,
  prompts: supabasePromptCatalog,
  jobs: supabaseGradingJobs(ctx.db),
  feedback: supabaseFeedbackLedger(),
  xp: { awardSubmitOnce: (ref) => awardXpOnce(ctx, "speaking_submit", ref) },
  userId: ctx.userId,
  now: () => new Date(),
});

export const listSpeaking = (ctx: UserContext, raw?: Record<string, string | undefined>) => list.listSpeaking(speakingPortsOf(ctx), raw);
export const startSpeaking = (ctx: UserContext, input: { testId: string; parts: number[] }) =>
  answers.startSpeaking(speakingPortsOf(ctx), input);
export const speakingForTaking = (ctx: UserContext, attemptId: string) => answers.speakingForTaking(speakingPortsOf(ctx), attemptId);
export const saveAnswer = (
  ctx: UserContext,
  attemptId: string,
  input: { index: number; durationMs: number; silent: boolean; audio: Uint8Array | null; mimeType: string },
) => answers.saveAnswer(speakingPortsOf(ctx), attemptId, input);
export const skipAnswer = (ctx: UserContext, attemptId: string, index: number) =>
  answers.skipAnswer(speakingPortsOf(ctx), attemptId, index);
export const transcribeOnce = (audio: Uint8Array, mimeType: string, durationMs: number) =>
  transcribe.transcribeOnce(getTranscriber(), audio, mimeType, durationMs);
export const finishSpeaking = (ctx: UserContext, attemptId: string) => result.finishSpeaking(speakingPortsOf(ctx), attemptId);
export const speakingResult = (ctx: UserContext, attemptId: string) => result.speakingResult(speakingPortsOf(ctx), attemptId);
export const refreshSpeaking = (ctx: UserContext, attemptId: string) => result.refreshSpeaking(speakingPortsOf(ctx), attemptId);
export const regradeSpeaking = (ctx: UserContext, attemptId: string) => result.regradeSpeaking(speakingPortsOf(ctx), attemptId);
export const answerAudioUrl = (ctx: UserContext, attemptId: string, index: number) =>
  result.answerAudioUrl(speakingPortsOf(ctx), attemptId, index);
export const spinImpromptu = (ctx: UserContext, input: { part: number; category?: string | null }) =>
  impromptu.spinImpromptu(speakingPortsOf(ctx), input);
export const startImpromptu = (ctx: UserContext, promptId: string) => impromptu.startImpromptu(speakingPortsOf(ctx), promptId);
export const impromptuHistory = (ctx: UserContext) => impromptu.impromptuHistory(speakingPortsOf(ctx));
