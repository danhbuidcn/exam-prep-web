// AI calls used by S3 screens. Each runs through askNow (cache, quota, 10 s limit).
import { z } from "zod";
import type { JobHandler } from "../ai/jobs";

/** F2 "Tra bằng AI": meaning of a word that is not in the library. */
export const vocabLookup: JobHandler<{ text: string }, { meaningVi: string; pos: string; definitionEn: string; example: string }> = {
  kind: "vocab_lookup",
  schema: z.object({ meaningVi: z.string(), pos: z.string(), definitionEn: z.string(), example: z.string() }),
  build: ({ text }) => ({
    model: "light",
    system:
      'You help Vietnamese IELTS learners. Return JSON {"meaningVi": short Vietnamese meaning (1-6 words), "pos": part of speech in English, "definitionEn": simple English definition, "example": one natural example sentence}.',
    prompt: text,
  }),
};

/** F4 step 4: a typed grammar answer that matched no listed answer. */
export const grammarCheck: JobHandler<
  { prompt: string; answer: string; accepted: string[] },
  { correct: boolean; noteVi: string }
> = {
  kind: "grammar_check",
  schema: z.object({ correct: z.boolean(), noteVi: z.string() }),
  build: ({ prompt, answer, accepted }) => ({
    model: "light",
    system:
      'You grade one grammar exercise for a Vietnamese learner. The answer is correct only if it is grammatical, does what the exercise asks and keeps the meaning of the model answers. Return JSON {"correct": boolean, "noteVi": one short sentence in Vietnamese explaining why}.',
    prompt: JSON.stringify({ exercise: prompt, modelAnswers: accepted, learnerAnswer: answer }),
  }),
};

/** F3 "Đặt câu": the learner writes one sentence using a word. */
export const sentenceCheck: JobHandler<
  { word: string; sentence: string },
  { usesWord: boolean; grammarOk: boolean; noteVi: string }
> = {
  kind: "vocab_sentence",
  schema: z.object({ usesWord: z.boolean(), grammarOk: z.boolean(), noteVi: z.string() }),
  build: ({ word, sentence }) => ({
    model: "light",
    system:
      'A Vietnamese learner wrote one English sentence that must use the given word (any form) with the right meaning. Return JSON {"usesWord": the word is used correctly, "grammarOk": no grammar mistakes, "noteVi": one short Vietnamese comment, with a corrected sentence if needed}.',
    prompt: JSON.stringify({ word, sentence }),
  }),
};

/** F4 "Viết câu của bạn": free sentence on the lesson's point, no XP. */
export const grammarSentence: JobHandler<
  { focus: string; sentence: string },
  { ok: boolean; issues: { quote: string; fix: string; whyVi: string }[] }
> = {
  kind: "grammar_sentence",
  schema: z.object({ ok: z.boolean(), issues: z.array(z.object({ quote: z.string(), fix: z.string(), whyVi: z.string() })) }),
  build: ({ focus, sentence }) => ({
    model: "light",
    system:
      'You check one English sentence by a Vietnamese IELTS learner practising a grammar point. Return JSON {"ok": true when there is no mistake, "issues": [{"quote": wrong part, "fix": corrected part, "whyVi": short Vietnamese reason}]}. Ignore style, only real mistakes.',
    prompt: JSON.stringify({ grammarPoint: focus, sentence }),
  }),
};
