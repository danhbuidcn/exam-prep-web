import { z } from "zod";
import { askNow, registerHandler, type AskResult, type JobHandler } from "../../platform/ai/ai-jobs";
import type { UserContext } from "../../platform/user-context";
import { gradeWriting, PROMPT_VERSION, type WritingResult } from "./infrastructure/ai-handlers";
import { finalizeWriting } from "./domain/finalize";
import { userLang } from "./jobs-state";
import { countWords, splitSentences, WRITING_FLOOR } from "./domain/text";

export const SAMPLE_BANDS = [7, 8, 9] as const;
export type SampleBand = (typeof SAMPLE_BANDS)[number];
export const SAMPLE_PROMPT_MIN_CHARS = 10;
const TOOL_TIMEOUT_MS = 90_000;

const text = z.string().trim();
const notes = z
  .array(z.object({ quote: text, note: text }))
  .max(5)
  .catch([]);
export const sampleResultSchema = z.object({
  text: text.min(1),
  analysis: z.object({ structure: notes, vocab: notes, grammar: notes, cohesion: notes }),
});
export type SampleResult = z.infer<typeof sampleResultSchema> & { wordCount: number };

export type SampleWritingInput = { promptVersion: number; prompt: string; band: SampleBand; idea: string; lang: "vi" | "en" };

export const sampleWriting: JobHandler<SampleWritingInput, z.infer<typeof sampleResultSchema>> = {
  kind: "sample_writing",
  schema: sampleResultSchema,
  build: (input) => ({
    model: "grade",
    system: `You write a model IELTS Writing Task 2 essay of about 260-300 words that a learner can study. Aim at band ${input.band}.0 (a band to learn from, not an exact score).${input.idea ? " Build the essay on the learner's own ideas." : ""}
Return only JSON: {"text": the whole essay (paragraphs separated by a blank line), "analysis": {"structure": [{"quote", "note"}], "vocab": [...], "grammar": [...], "cohesion": [...]}} with 2-4 items per list; every quote is copied word for word from the essay. ${input.lang === "vi" ? "Write every note in Vietnamese; text and quote stay in English." : "Write every note in simple English."}`,
    prompt: JSON.stringify({ question: input.prompt, learner_ideas: input.idea || null }),
  }),
};
registerHandler(sampleWriting);

export type GradePastedInput = { prompt: string; text: string };
export type GradedPaste = Pick<WritingResult, "bands" | "criteria_comments" | "strengths" | "improvement" | "issues"> & {
  wordCount: number;
};

export async function gradePastedWriting(
  ctx: UserContext,
  input: GradePastedInput,
): Promise<AskResult<GradedPaste> | { status: "too_short"; wordCount: number }> {
  const wordCount = countWords(input.text);
  if (wordCount < WRITING_FLOOR[2]) return { status: "too_short", wordCount };
  const sentences = splitSentences(input.text);
  const prompt = input.prompt.trim();
  const asked = await askNow(
    gradeWriting,
    {
      promptVersion: PROMPT_VERSION,
      task: 2,
      variant: "academic",
      type: "Essay",
      prompt: prompt || "(no question given: judge the task from the essay itself)",
      visual: null,
      minWords: 250,
      wordCount,
      sentences,
      lang: await userLang(ctx),
    },
    ctx.userId,
    { timeoutMs: TOOL_TIMEOUT_MS },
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
  ctx: UserContext,
  input: { prompt: string; band: SampleBand; idea: string },
): Promise<AskResult<SampleResult>> {
  const asked = await askNow(
    sampleWriting,
    { promptVersion: 1, prompt: input.prompt.trim(), band: input.band, idea: input.idea.trim(), lang: await userLang(ctx) },
    ctx.userId,
    { timeoutMs: TOOL_TIMEOUT_MS },
  );
  return asked.status === "done" ? { status: "done", result: { ...asked.result, wordCount: countWords(asked.result.text) } } : asked;
}
