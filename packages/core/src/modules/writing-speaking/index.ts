import "./infrastructure/ai-short-writing";
export * from "./composition/examiner";
export * from "./composition/feedback";
export * from "./composition/short-writing";
export * from "./composition/speaking";
export * from "./composition/writing";
export * from "./composition/writing-tools";
export { type SpeakingResult, type WritingResult } from "./infrastructure/ai-handlers";
export {
  EXAM_CRITERIA,
  examAnswerSchema,
  examSummaryInput,
  planExam,
  summarizeExam,
  wordsPerMinute,
  type ExamAnswerInput,
  type ExamAnswerOutcome,
  type ExamAnswerResult,
  type ExamMode,
  type ExamPlan,
  type SpeakingExamQuestion,
} from "./domain/examiner";
export { gradeExamAnswer } from "./infrastructure/ai-examiner";
export { FEEDBACK_LIST, WS_MISTAKES_LIST, type FeedbackListItem } from "./application/feedback/list";
export type { RewriteCheckResult } from "./application/feedback/rewrite";
export type { CardIssue, RewriteCard } from "./domain/rewrite-cards";
export { grammarTopicFor } from "./domain/grammar-map";
export type { GradeState } from "./domain/grading-jobs";
export { PAUSE_SECONDS, speechMetrics, speedZone, spreadWords, type SpeechMetrics, type TimedWord } from "./domain/metrics";
export { flattenQuestions, type FlatQuestion, type SpeakingTest, type Toolkit, type WritingPrompt } from "./domain/prompts";
export { clearPromptCache } from "./infrastructure/supabase-prompt-catalog";
export { feedbackSamples } from "./infrastructure/feedback-samples";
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
export { SPEAKING_LIST } from "./application/speaking/list";
export type { SpeakingState } from "./application/speaking/result";
export { AUDIO_BUCKET } from "./infrastructure/supabase-audio-storage";
export { getTranscriber } from "./infrastructure/speech";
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
  sampleResultSchema,
  type GradePastedInput,
  type GradedPaste,
  type SampleBand,
  type SampleResult,
  type SampleWritingInput,
} from "./domain/writing-tools";
export { sampleWriting } from "./infrastructure/ai-sample-writing";
export { WRITING_LIST } from "./application/writing/list";
export type { WritingSubmitResult } from "./application/writing/taking";
export type { IssueView, WritingTaskView } from "./application/writing/result";
