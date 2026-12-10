import { registerHandler, type JobHandler } from "../../../platform/ai/ai-jobs";
import { SHORT_WRITING_JOB, shortResultSchema, type GradeShortInput, type ShortResult } from "../domain/short-result";

export const gradeShortWriting: JobHandler<GradeShortInput, ShortResult> = {
  kind: SHORT_WRITING_JOB,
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
