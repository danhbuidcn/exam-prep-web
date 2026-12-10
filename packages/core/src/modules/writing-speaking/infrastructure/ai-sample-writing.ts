import { registerHandler, type JobHandler } from "../../../platform/ai/ai-jobs";
import { SAMPLE_WRITING_JOB, sampleResultSchema, type SampleDraft, type SampleWritingInput } from "../domain/writing-tools";

export const sampleWriting: JobHandler<SampleWritingInput, SampleDraft> = {
  kind: SAMPLE_WRITING_JOB,
  schema: sampleResultSchema,
  build: (input) => ({
    model: "grade",
    system: `You write a model IELTS Writing Task 2 essay of about 260-300 words that a learner can study. Aim at band ${input.band}.0 (a band to learn from, not an exact score).${input.idea ? " Build the essay on the learner's own ideas." : ""}
Return only JSON: {"text": the whole essay (paragraphs separated by a blank line), "analysis": {"structure": [{"quote", "note"}], "vocab": [...], "grammar": [...], "cohesion": [...]}} with 2-4 items per list; every quote is copied word for word from the essay. ${input.lang === "vi" ? "Write every note in Vietnamese; text and quote stay in English." : "Write every note in simple English."}`,
    prompt: JSON.stringify({ question: input.prompt, learner_ideas: input.idea || null }),
  }),
};
registerHandler(sampleWriting);
