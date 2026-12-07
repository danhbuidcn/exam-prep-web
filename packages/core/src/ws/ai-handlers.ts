// S4 AI jobs: grade_writing, grade_speaking (queued), rewrite_check (asked right away).
// Schemas are lenient on input shape (the model drifts) and strict on what the screens need.
// Bump PROMPT_VERSION when a prompt or schema changes: it is part of the cache key.
import { z } from "zod";
import { registerHandler, type JobHandler } from "../ai/jobs";

export const PROMPT_VERSION = 1;

const band = z.coerce.number().min(0).max(9);
const score = z.coerce.number().min(0).max(9);
const text = z.string().trim();
const cefr = z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]).catch("B1");
const writingCriterion = z.enum(["task", "coherence", "lexical", "grammar"]);
const speakingCriterion = z.enum(["fluency", "lexical", "grammar", "pronunciation"]);
const dist = z.object({ A1: z.coerce.number(), A2: z.coerce.number(), B1: z.coerce.number(), B2: z.coerce.number(), C1: z.coerce.number(), C2: z.coerce.number() }).partial();
const keepPhrase = z.object({ phrase: text, meaning_vi: text.catch("") });
const rephrase = z.object({ phrase: text, count: z.coerce.number().int().min(1).catch(1), alternatives: z.array(text).max(3) });

export const writingResultSchema = z.object({
  word_count: z.coerce.number().int().catch(0),
  bands: z.object({ task: band, coherence: band, lexical: band, grammar: band, overall: band.optional() }),
  cefr,
  sub_scores: z.object({
    task: z.object({ addressing: score, development: score, position: score, format: score }).partial(),
    coherence: z.object({ organisation: score, paragraphing: score, linking: score }).partial(),
    lexical: z.object({ range: score, accuracy: score, collocation: score }).partial(),
    grammar: z.object({ range: score, accuracy: score, punctuation: score }).partial(),
  }).partial().catch({}),
  criteria_comments: z.object({ task: text, coherence: text, lexical: text, grammar: text }),
  strengths: z.array(text).min(1).max(3),
  focus_next: z.object({ criterion: writingCriterion, comment: text }),
  improvement: z.array(z.object({ title: text, detail: text, priority: z.boolean().catch(false) })).min(1).max(5),
  issues: z.array(z.object({
    id: z.coerce.string(),
    criterion: writingCriterion,
    type: text,
    sentence_index: z.coerce.number().int().min(0),
    quote: text,
    fix: text,
    why: text,
  })).max(40),
  sentence_upgrades: z.array(z.object({ sentence_index: z.coerce.number().int().min(0), original: text, upgraded: text, keep_phrases: z.array(keepPhrase).max(4).catch([]) })).max(12).catch([]),
  vocab_distribution: dist.catch({}),
  rephrase: z.array(rephrase).max(6).catch([]),
  outline: z.array(z.object({ idea: text, upgraded: text })).max(6).catch([]),
  improved_version: text.catch(""),
});
export type WritingResult = z.infer<typeof writingResultSchema>;

export const speakingResultSchema = z.object({
  bands: z.object({ fluency: band, lexical: band, grammar: band, pronunciation: band, overall: band.optional() }),
  pronunciation_basis: z.enum(["transcript", "audio"]).catch("transcript"),
  cefr,
  sub_scores: z.object({
    fluency: z.object({ fluency: score, cohesion: score, development: score }).partial(),
    lexical: z.object({ range: score, accuracy: score, collocation: score }).partial(),
    grammar: z.object({ range: score, accuracy: score }).partial(),
    pronunciation: z.object({ sounds: score, stress_rhythm: score, intonation: score }).partial(),
  }).partial().catch({}),
  criteria_comments: z.object({ fluency: text, lexical: text, grammar: text, pronunciation: text }),
  strengths: z.array(text).min(1).max(3),
  focus_next: z.object({ criterion: speakingCriterion, comment: text }),
  improvement: z.array(z.object({ title: text, points: z.array(text).max(4).catch([]), priority: z.boolean().catch(false) })).min(1).max(5),
  issues: z.array(z.object({
    id: z.coerce.string(),
    criterion: speakingCriterion,
    type: text,
    answer_index: z.coerce.number().int().min(0),
    quote: text,
    fix: text,
    why: text,
    ipa: text.optional().catch(undefined),
  })).max(40),
  better_answers: z.array(z.object({ answer_index: z.coerce.number().int().min(0), text })).max(30).catch([]),
  sentence_upgrades: z.array(z.object({
    answer_index: z.coerce.number().int().min(0), original: text, upgraded: text, structure: text.optional().catch(undefined), keep_phrases: z.array(keepPhrase).max(4).catch([]),
  })).max(12).catch([]),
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

// ---- Inputs ----

export type GradeWritingInput = {
  promptVersion: number;
  task: 1 | 2;
  variant: "academic" | "general";
  type: string;
  prompt: string;
  /** Chart or image described in words (the model never gets images). */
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

// Short summaries of the public IELTS band descriptors (own wording), used as the marking guide.
const WRITING_GUIDE = `Marking guide (IELTS Writing band descriptors, summarised):
- Task Achievement / Response: band 9 fully addresses every part with a fully developed position (Task 2) or a clear overview and well-selected key features (Task 1); band 7 covers all parts, clear position or overview, main ideas extended but may over-generalise; band 6 addresses all parts though some more fully than others, relevant position but conclusions may be unclear or repetitive; band 5 addresses the task only partly, ideas limited or not developed; band 4 responds minimally or tangentially. Under-length pieces lose marks here.
- Coherence & Cohesion: band 9 cohesion attracts no attention, skilful paragraphing; band 7 logical progression, a clear central topic per paragraph, range of linkers with some over/under-use; band 6 coherent overall, linkers used but mechanical or faulty, paragraphing not always logical; band 5 some organisation but lacks progression, limited or overused linkers, paragraphing inadequate.
- Lexical Resource: band 9 wide, natural and sophisticated, rare slips; band 7 enough range for flexibility and precision, some less common items and collocation awareness, occasional errors in word choice/spelling; band 6 adequate range, attempts less common words with some inaccuracy, errors do not impede communication; band 5 limited range, noticeable errors that may cause difficulty.
- Grammatical Range & Accuracy: band 9 wide range, full flexibility and accuracy; band 7 variety of complex structures, frequent error-free sentences, a few errors; band 6 mix of simple and complex forms, some errors that rarely reduce communication; band 5 limited range, complex sentences attempted but less accurate, frequent errors.`;

export const SPEAKING_GUIDE = `Marking guide (IELTS Speaking band descriptors, summarised):
- Fluency & Coherence: band 9 speaks fluently with only rare repetition or self-correction, fully coherent; band 7 speaks at length without noticeable effort, some hesitation or repetition, flexible connectives; band 6 willing to speak at length but loses coherence at times through repetition, self-correction or hesitation, connectives not always appropriate; band 5 maintains flow but relies on repetition, self-correction and/or slow speech, overuses some connectives.
- Lexical Resource: band 9 full flexibility and precision, idiomatic; band 7 flexible on various topics, some less common and idiomatic vocabulary, paraphrases well; band 6 wide enough to discuss topics at length, meaning clear despite inappropriacies; band 5 manages familiar topics, limited flexibility, attempts paraphrase with mixed success.
- Grammatical Range & Accuracy: band 9 full range, consistently accurate; band 7 range of complex structures with some flexibility, frequent error-free sentences; band 6 mix of simple and complex structures, limited flexibility, errors rarely impede; band 5 basic forms reasonably accurate, limited complex structures with errors.
- Pronunciation: band 9 full range of features, effortless to understand; band 7 shows most positive features of band 8 with some lapses; band 6 range of features with mixed control, generally understood though some words mispronounced; band 5 shows some features of band 6 with less control.`;

export const langNote = (lang: "vi" | "en") =>
  lang === "vi"
    ? "Write every comment, strength, improvement, title, detail, why and meaning in Vietnamese. Quotes, fixes, upgraded sentences and model answers stay in English."
    : "Write every comment in simple English.";

export const gradeWriting: JobHandler<GradeWritingInput, WritingResult> = {
  kind: "grade_writing",
  schema: writingResultSchema,
  build: (input) => ({
    model: "grade",
    system: `You are a strict, fair IELTS Writing examiner grading one task by a Vietnamese learner. Grade with half bands (0-9, step 0.5).
${WRITING_GUIDE}
Return only JSON with these keys: word_count, bands {task, coherence, lexical, grammar, overall}, cefr (A1..C2), sub_scores {task {addressing, development, position, format}, coherence {organisation, paragraphing, linking}, lexical {range, accuracy, collocation}, grammar {range, accuracy, punctuation}} (each 0-9), criteria_comments {task, coherence, lexical, grammar} (2 sentences each), strengths (1-3 short items), focus_next {criterion, comment}, improvement (exactly 3 items {title, detail, priority}, exactly one priority true), issues [{id "i1".., criterion task|coherence|lexical|grammar, type (short English label such as "Article", "Subject–verb agreement", "Collocation", "Word choice", "Verb tense", "Paragraphing", "Development"), sentence_index (index in the numbered sentences), quote (exact words copied from that sentence), fix, why}], sentence_upgrades [{sentence_index, original (the whole sentence), upgraded (band +1 version), keep_phrases [{phrase, meaning_vi}]}] for the 3-6 weakest sentences, vocab_distribution {A1..C2 percentages summing to 100}, rephrase [{phrase, count, alternatives (2)}] for overused phrases, outline [{idea, upgraded}] (the learner's own plan, one per paragraph), improved_version (the whole text rewritten one band higher, keeping the learner's ideas).
Every quote must appear word for word in the learner's text. ${langNote(input.lang)}`,
    prompt: JSON.stringify({
      task: input.task,
      module: input.variant,
      question_type: input.type,
      question: input.prompt,
      visual_description: input.visual,
      minimum_words: input.minWords,
      word_count: input.wordCount,
      numbered_sentences: input.sentences.map((s, i) => `${i}: ${s}`),
    }),
  }),
};

export const gradeSpeaking: JobHandler<GradeSpeakingInput, SpeakingResult> = {
  kind: "grade_speaking",
  schema: speakingResultSchema,
  build: (input) => ({
    model: "grade",
    system: `You are a strict, fair IELTS Speaking examiner grading a Vietnamese learner from transcripts of their answers (speech recognition, so ignore missing punctuation). Grade with half bands (0-9, step 0.5).
${SPEAKING_GUIDE}
Pronunciation can only be estimated from the transcript and the given confidence values; say so in its comment.
Return only JSON with these keys: bands {fluency, lexical, grammar, pronunciation, overall}, pronunciation_basis "transcript", cefr, sub_scores {fluency {fluency, cohesion, development}, lexical {range, accuracy, collocation}, grammar {range, accuracy}, pronunciation {sounds, stress_rhythm, intonation}}, criteria_comments {fluency, lexical, grammar, pronunciation}, strengths (1-3), focus_next {criterion, comment}, improvement (exactly 3 {title, points (1-3, each naming the answer like "Answer 3: ..."), priority}, exactly one priority true), issues [{id "s1".., criterion fluency|lexical|grammar|pronunciation, type (pronunciation types: "Word stress", "Missing ending sound", "Sound substitution", "Intonation"), answer_index, quote (exact words from that transcript), fix, why, ipa (pronunciation only, e.g. "/ˌjuːnɪˈvɜːsəti/")}], better_answers [{answer_index, text (a band +1 answer in the learner's voice)}] for every answer, sentence_upgrades [{answer_index, original (one sentence copied from the transcript), upgraded, structure, keep_phrases [{phrase, meaning_vi}]}] for the 3-6 weakest sentences, vocab_distribution {A1..C2 summing to 100}, rephrase [{phrase, count, alternatives (2)}], parts_graded.
Every quote must appear word for word in the transcript of its answer. ${langNote(input.lang)}`,
    prompt: JSON.stringify({ parts: input.parts, answers: input.answers }),
  }),
};

export const rewriteCheck: JobHandler<RewriteInput, RewriteResult> = {
  kind: "rewrite_check",
  schema: rewriteResultSchema,
  build: (input) => ({
    model: "light",
    system: `A Vietnamese IELTS learner rewrote one sentence to fix listed mistakes. For each issue decide if the rewrite fixes it (any correct fix counts, not only the suggested one; a new mistake does not count against old issues). Return JSON {"fixed": true when no issue remains, "remaining_issues": ids not fixed, "feedback": one short sentence${input.lang === "vi" ? " in Vietnamese" : ""}}.`,
    prompt: JSON.stringify({ original: input.original, issues: input.issues, rewrite: input.rewrite }),
  }),
};

// Queued kinds must be known to runPending (it fails jobs of unknown kinds).
registerHandler(gradeWriting);
registerHandler(gradeSpeaking);
