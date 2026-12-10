import type { UserContext } from "../../platform/user-context";
import { awardXpOnce } from "../progress";
import * as shortWriting from "./application/short-writing";
import * as writingList from "./application/writing/list";
import * as writingResults from "./application/writing/result";
import * as writingTaking from "./application/writing/taking";
import type { WritingPorts } from "./application/writing/writing-ports";
import "./infrastructure/ai-short-writing";
import { supabaseFeedbackLedger, supabaseGradingJobs } from "./infrastructure/supabase-grading-jobs";
import { supabasePromptCatalog } from "./infrastructure/supabase-prompt-catalog";
import { supabaseShortWriting } from "./infrastructure/supabase-short-writing";
import { supabaseWriting } from "./infrastructure/supabase-writing";
export { type SpeakingResult, type WritingResult } from "./infrastructure/ai-handlers";
export {
  EXAM_CRITERIA,
  examAnswerSchema,
  examSummaryInput,
  gradeExamAnswer,
  gradeExamAnswerNow,
  planExam,
  startSpeakingExam,
  summarizeExam,
  wordsPerMinute,
  type ExamAnswerInput,
  type ExamAnswerOutcome,
  type ExamAnswerResult,
  type ExamMode,
  type ExamPlan,
  type SpeakingExamQuestion,
} from "./examiner";
export {
  FEEDBACK_LIST,
  WS_MISTAKES_LIST,
  checkRewrite,
  checkVocabCard,
  listFeedback,
  listWsMistakes,
  revealRewrite,
  rewriteCards,
  type CardIssue,
  type FeedbackListItem,
  type RewriteCard,
  type RewriteCheckResult,
} from "./feedback-service";
export { grammarTopicFor } from "./domain/grammar-map";
export { aiQuota, type GradeState } from "./jobs-state";
export { PAUSE_SECONDS, speechMetrics, speedZone, spreadWords, type SpeechMetrics, type TimedWord } from "./domain/metrics";
export {
  clearPromptCache,
  flattenQuestions,
  speakingTests,
  type FlatQuestion,
  type SpeakingTest,
  type Toolkit,
  type WritingPrompt,
} from "./prompts-repo";
export { feedbackSamples } from "./samples";
export {
  PARAGRAPH_MAX_WORDS,
  PARAGRAPH_MIN_WORDS,
  SENTENCES_NEEDED,
  SENTENCE_MIN_WORDS,
  SHORT_FIRST_UNIT,
  SHORT_LAST_UNIT,
  SHORT_PROMPTS,
  canSubmitShort,
  longSentences,
  shortModeOf,
  shortUnitFor,
  type ShortMode,
} from "./domain/short-text";
export {
  SHORT_PROMPT_VERSION,
  STRUCTURE_PARTS,
  finalizeShort,
  shortResultSchema,
  type GradeShortInput,
  type ShortResult,
} from "./domain/short-result";
export { gradeShortWriting } from "./infrastructure/ai-short-writing";
export type { ShortWritingView } from "./application/short-writing";
export {
  AUDIO_BUCKET,
  SPEAKING_LIST,
  answerAudioUrl,
  finishSpeaking,
  impromptuHistory,
  listSpeaking,
  refreshSpeaking,
  regradeSpeaking,
  saveAnswer,
  skipAnswer,
  speakingForTaking,
  speakingResult,
  spinImpromptu,
  startImpromptu,
  startSpeaking,
  transcribeOnce,
  type SpeakingState,
} from "./speaking-service";
export { getTranscriber } from "./speech";
export {
  SPEAKING_MAX_SECONDS,
  SPEAKING_MIN_WORDS,
  WRITING_FLOOR,
  WRITING_MIN,
  WRITING_MINUTES,
  cefrFromBand,
  countWords,
  criteriaBand,
  roundHalfBand,
  splitSentences,
  writingTestBand,
} from "./domain/text";
export {
  SAMPLE_BANDS,
  SAMPLE_PROMPT_MIN_CHARS,
  gradePastedWriting,
  sampleResultSchema,
  sampleWriting,
  sampleWritingFor,
  type GradePastedInput,
  type GradedPaste,
  type SampleBand,
  type SampleResult,
  type SampleWritingInput,
} from "./tools";
export { WRITING_LIST } from "./application/writing/list";
export type { WritingSubmitResult } from "./application/writing/taking";
export type { IssueView, WritingTaskView } from "./application/writing/result";

const shortWritingPortsOf = (ctx: UserContext): shortWriting.ShortWritingPorts => ({
  shortWriting: supabaseShortWriting(ctx.db),
  jobs: supabaseGradingJobs(ctx.db),
  userId: ctx.userId,
  now: () => new Date(),
});

export const openShortWriting = (ctx: UserContext, unit: number, options?: { fresh?: boolean }) =>
  shortWriting.openShortWriting(shortWritingPortsOf(ctx), unit, options);
export const saveShortWritingDraft = (ctx: UserContext, id: string, input: { text: string }) =>
  shortWriting.saveShortWritingDraft(shortWritingPortsOf(ctx), id, input);
export const submitShortWriting = (ctx: UserContext, id: string, input: { text: string }) =>
  shortWriting.submitShortWriting(shortWritingPortsOf(ctx), id, input);
export const shortWritingResult = (ctx: UserContext, id: string) => shortWriting.shortWritingResult(shortWritingPortsOf(ctx), id);
export const refreshShortWriting = (ctx: UserContext, id: string) => shortWriting.refreshShortWriting(shortWritingPortsOf(ctx), id);
export const regradeShortWriting = (ctx: UserContext, id: string) => shortWriting.regradeShortWriting(shortWritingPortsOf(ctx), id);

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
