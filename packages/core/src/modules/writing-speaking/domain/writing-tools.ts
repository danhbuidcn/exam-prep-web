import { z } from "zod";
import type { WritingResult } from "./feedback-schema";

export const SAMPLE_BANDS = [7, 8, 9] as const;
export type SampleBand = (typeof SAMPLE_BANDS)[number];
export const SAMPLE_PROMPT_MIN_CHARS = 10;
export const SAMPLE_WRITING_JOB = "sample_writing";

const text = z.string().trim();
const notes = z
  .array(z.object({ quote: text, note: text }))
  .max(5)
  .catch([]);
export const sampleResultSchema = z.object({
  text: text.min(1),
  analysis: z.object({ structure: notes, vocab: notes, grammar: notes, cohesion: notes }),
});
export type SampleDraft = z.infer<typeof sampleResultSchema>;
export type SampleResult = SampleDraft & { wordCount: number };

export type SampleWritingInput = { promptVersion: number; prompt: string; band: SampleBand; idea: string; lang: "vi" | "en" };

export type GradePastedInput = { prompt: string; text: string };
export type GradedPaste = Pick<WritingResult, "bands" | "criteria_comments" | "strengths" | "improvement" | "issues"> & {
  wordCount: number;
};
