import type { AiOutcome } from "../domain/feedback-history";
import { PROMPT_VERSION, type GradeWritingInput, type WritingResult } from "../domain/feedback-schema";
import { finalizeWriting } from "../domain/finalize";
import { countWords, splitSentences, WRITING_FLOOR } from "../domain/text";
import type { GradePastedInput, GradedPaste, SampleBand, SampleDraft, SampleResult, SampleWritingInput } from "../domain/writing-tools";
import type { GradingJobs } from "../domain/ws-repository";

const SAMPLE_PROMPT_VERSION = 1;
const PASTED_MIN_WORDS = 250;

export type WritingToolsAi = {
  gradeWriting(input: GradeWritingInput, userId: string): Promise<AiOutcome<WritingResult>>;
  sampleWriting(input: SampleWritingInput, userId: string): Promise<AiOutcome<SampleDraft>>;
};

export type WritingToolsPorts = { ai: WritingToolsAi; jobs: GradingJobs; userId: string };

export async function gradePastedWriting(
  ports: WritingToolsPorts,
  input: GradePastedInput,
): Promise<AiOutcome<GradedPaste> | { status: "too_short"; wordCount: number }> {
  const wordCount = countWords(input.text);
  if (wordCount < WRITING_FLOOR[2]) return { status: "too_short", wordCount };
  const sentences = splitSentences(input.text);
  const prompt = input.prompt.trim();
  const asked = await ports.ai.gradeWriting(
    {
      promptVersion: PROMPT_VERSION,
      task: 2,
      variant: "academic",
      type: "Essay",
      prompt: prompt || "(no question given: judge the task from the essay itself)",
      visual: null,
      minWords: PASTED_MIN_WORDS,
      wordCount,
      sentences,
      lang: await ports.jobs.lang(ports.userId),
    },
    ports.userId,
  );
  if (asked.status !== "done") return asked;
  const r = finalizeWriting(asked.result, { text: input.text, sentences, wordCount });
  return {
    status: "done",
    result: {
      bands: r.bands,
      criteria_comments: r.criteria_comments,
      strengths: r.strengths,
      improvement: r.improvement,
      issues: r.issues,
      wordCount,
    },
  };
}

export async function sampleWritingFor(
  ports: WritingToolsPorts,
  input: { prompt: string; band: SampleBand; idea: string },
): Promise<AiOutcome<SampleResult>> {
  const asked = await ports.ai.sampleWriting(
    {
      promptVersion: SAMPLE_PROMPT_VERSION,
      prompt: input.prompt.trim(),
      band: input.band,
      idea: input.idea.trim(),
      lang: await ports.jobs.lang(ports.userId),
    },
    ports.userId,
  );
  return asked.status === "done" ? { status: "done", result: { ...asked.result, wordCount: countWords(asked.result.text) } } : asked;
}
