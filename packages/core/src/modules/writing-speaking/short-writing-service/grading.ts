import { z } from "zod";
import { registerHandler, type JobHandler } from "../../../platform/ai/ai-jobs";
import { type ShortMode } from "../domain/short-text";

export const SHORT_PROMPT_VERSION = 1;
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

export const gradeShortWriting: JobHandler<GradeShortInput, ShortResult> = {
  kind: "grade_short_writing",
  schema: shortResultSchema,
  build: (input) => ({
    model: "light",
    system: `You are a kind, precise English teacher checking short writing by a Vietnamese learner at A2–B1 level (no IELTS band).
Return only JSON: {"score": 0-10 (half points allowed), "summary": one sentence, ${input.mode === "paragraph" ? `"structure": exactly 4 items [{"part": "topic"|"support"|"conclusion"|"grammar", "ok": true|false, "note": a few words, e.g. which sentence}] (topic = a topic sentence first, support = 2-3 supporting ideas with examples, conclusion = a closing sentence, grammar = uses the target grammar), ` : ""}"sentences": one item per numbered sentence in order [{"text": the sentence copied exactly, "fixes": [{"from": exact wrong words copied from the sentence, "to": the correction}] (empty when correct), "better": a more natural version or null when the sentence is already good, "why": one short line}]}.
Judge grammar and word choice, whether the task is answered, and use of the target grammar: ${input.grammar}.${input.lang === "vi" ? " Write summary, note and why in Vietnamese; text, from, to and better stay in English." : " Write every comment in simple English."}`,
    prompt: JSON.stringify({
      task: input.task,
      word_count: input.wordCount,
      numbered_sentences: input.sentences.map((s, i) => `${i}: ${s}`),
    }),
  }),
};
registerHandler(gradeShortWriting);

export function finalizeShort(result: ShortResult): ShortResult {
  return {
    ...result,
    score: Math.round(result.score * 2) / 2,
    sentences: result.sentences
      .filter((s) => s.text)
      .map((s) => ({ ...s, fixes: s.fixes.filter((f) => f.from && s.text.includes(f.from)), better: s.better || null })),
  };
}
