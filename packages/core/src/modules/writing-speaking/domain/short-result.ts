import { z } from "zod";
import type { ShortMode } from "./short-text";

export const SHORT_PROMPT_VERSION = 1;
export const SHORT_WRITING_JOB = "grade_short_writing";
export const STRUCTURE_PARTS = ["topic", "support", "conclusion", "grammar"] as const;

export const text = z.string().trim();
export const shortResultSchema = z.object({
  score: z.coerce.number().min(0).max(10),
  summary: text,
  structure: z
    .array(z.object({ part: z.enum(STRUCTURE_PARTS), ok: z.boolean(), note: text.catch("") }))
    .max(4)
    .optional()
    .catch(undefined),
  sentences: z
    .array(
      z.object({
        text,
        fixes: z
          .array(z.object({ from: text, to: z.string() }))
          .max(8)
          .catch([]),
        better: text.nullish().catch(null),
        why: text.catch(""),
      }),
    )
    .max(30),
});
export type ShortResult = z.infer<typeof shortResultSchema>;

export type GradeShortInput = {
  promptVersion: number;
  mode: ShortMode;
  task: string;
  grammar: string;
  wordCount: number;
  sentences: string[];
  lang: "vi" | "en";
};

export function finalizeShort(result: ShortResult): ShortResult {
  return {
    ...result,
    score: Math.round(result.score * 2) / 2,
    sentences: result.sentences
      .filter((s) => s.text)
      .map((s) => ({ ...s, fixes: s.fixes.filter((f) => f.from && s.text.includes(f.from)), better: s.better || null })),
  };
}
