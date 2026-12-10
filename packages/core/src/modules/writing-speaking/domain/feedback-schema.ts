import { z } from "zod";

export const PROMPT_VERSION = 1;
export const WRITING_JOB = "grade_writing";
export const SPEAKING_JOB = "grade_speaking";
export const REWRITE_JOB = "rewrite_check";

const band = z.coerce.number().min(0).max(9);
const score = z.coerce.number().min(0).max(9);
const text = z.string().trim();
const cefr = z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]).catch("B1");
const writingCriterion = z.enum(["task", "coherence", "lexical", "grammar"]);
const speakingCriterion = z.enum(["fluency", "lexical", "grammar", "pronunciation"]);
const dist = z
  .object({
    A1: z.coerce.number(),
    A2: z.coerce.number(),
    B1: z.coerce.number(),
    B2: z.coerce.number(),
    C1: z.coerce.number(),
    C2: z.coerce.number(),
  })
  .partial();
const keepPhrase = z.object({ phrase: text, meaning_vi: text.catch("") });
const rephrase = z.object({ phrase: text, count: z.coerce.number().int().min(1).catch(1), alternatives: z.array(text).max(3) });

export const writingResultSchema = z.object({
  word_count: z.coerce.number().int().catch(0),
  bands: z.object({ task: band, coherence: band, lexical: band, grammar: band, overall: band.optional() }),
  cefr,
  sub_scores: z
    .object({
      task: z.object({ addressing: score, development: score, position: score, format: score }).partial(),
      coherence: z.object({ organisation: score, paragraphing: score, linking: score }).partial(),
      lexical: z.object({ range: score, accuracy: score, collocation: score }).partial(),
      grammar: z.object({ range: score, accuracy: score, punctuation: score }).partial(),
    })
    .partial()
    .catch({}),
  criteria_comments: z.object({ task: text, coherence: text, lexical: text, grammar: text }),
  strengths: z.array(text).min(1).max(3),
  focus_next: z.object({ criterion: writingCriterion, comment: text }),
  improvement: z
    .array(z.object({ title: text, detail: text, priority: z.boolean().catch(false) }))
    .min(1)
    .max(5),
  issues: z
    .array(
      z.object({
        id: z.coerce.string(),
        criterion: writingCriterion,
        type: text,
        sentence_index: z.coerce.number().int().min(0),
        quote: text,
        fix: text,
        why: text,
      }),
    )
    .max(40),
  sentence_upgrades: z
    .array(
      z.object({
        sentence_index: z.coerce.number().int().min(0),
        original: text,
        upgraded: text,
        keep_phrases: z.array(keepPhrase).max(4).catch([]),
      }),
    )
    .max(12)
    .catch([]),
  vocab_distribution: dist.catch({}),
  rephrase: z.array(rephrase).max(6).catch([]),
  outline: z
    .array(z.object({ idea: text, upgraded: text }))
    .max(6)
    .catch([]),
  improved_version: text.catch(""),
});
export type WritingResult = z.infer<typeof writingResultSchema>;

export const speakingResultSchema = z.object({
  bands: z.object({ fluency: band, lexical: band, grammar: band, pronunciation: band, overall: band.optional() }),
  pronunciation_basis: z.enum(["transcript", "audio"]).catch("transcript"),
  cefr,
  sub_scores: z
    .object({
      fluency: z.object({ fluency: score, cohesion: score, development: score }).partial(),
      lexical: z.object({ range: score, accuracy: score, collocation: score }).partial(),
      grammar: z.object({ range: score, accuracy: score }).partial(),
      pronunciation: z.object({ sounds: score, stress_rhythm: score, intonation: score }).partial(),
    })
    .partial()
    .catch({}),
  criteria_comments: z.object({ fluency: text, lexical: text, grammar: text, pronunciation: text }),
  strengths: z.array(text).min(1).max(3),
  focus_next: z.object({ criterion: speakingCriterion, comment: text }),
  improvement: z
    .array(z.object({ title: text, points: z.array(text).max(4).catch([]), priority: z.boolean().catch(false) }))
    .min(1)
    .max(5),
  issues: z
    .array(
      z.object({
        id: z.coerce.string(),
        criterion: speakingCriterion,
        type: text,
        answer_index: z.coerce.number().int().min(0),
        quote: text,
        fix: text,
        why: text,
        ipa: text.optional().catch(undefined),
      }),
    )
    .max(40),
  better_answers: z
    .array(z.object({ answer_index: z.coerce.number().int().min(0), text }))
    .max(30)
    .catch([]),
  sentence_upgrades: z
    .array(
      z.object({
        answer_index: z.coerce.number().int().min(0),
        original: text,
        upgraded: text,
        structure: text.optional().catch(undefined),
        keep_phrases: z.array(keepPhrase).max(4).catch([]),
      }),
    )
    .max(12)
    .catch([]),
  vocab_distribution: dist.catch({}),
  rephrase: z.array(rephrase).max(6).catch([]),
  parts_graded: z.array(z.coerce.number().int()).catch([]),
});
export type SpeakingResult = z.infer<typeof speakingResultSchema>;

export const rewriteResultSchema = z.object({
  fixed: z.boolean(),
  remaining_issues: z.array(z.coerce.string()),
  feedback: text,
});
export type RewriteResult = z.infer<typeof rewriteResultSchema>;

export type GradeWritingInput = {
  promptVersion: number;
  task: 1 | 2;
  variant: "academic" | "general";
  type: string;
  prompt: string;
  visual: string | null;
  minWords: number;
  wordCount: number;
  sentences: string[];
  lang: "vi" | "en";
};

export type GradeSpeakingInput = {
  promptVersion: number;
  parts: number[];
  answers: {
    index: number;
    part: number;
    question: string;
    transcript: string;
    metrics: { wpm: number; pauses: number; fillers: number; confidence: number | null };
  }[];
  lang: "vi" | "en";
};

export type RewriteInput = {
  promptVersion: number;
  original: string;
  issues: { id: string; quote: string; fix: string; why: string }[];
  rewrite: string;
  lang: "vi" | "en";
};
