import { registerHandler, type JobHandler } from "../../../platform/ai/ai-jobs";
import {
  REWRITE_JOB,
  SPEAKING_JOB,
  WRITING_JOB,
  rewriteResultSchema,
  speakingResultSchema,
  writingResultSchema,
  type GradeSpeakingInput,
  type GradeWritingInput,
  type RewriteInput,
  type RewriteResult,
  type SpeakingResult,
  type WritingResult,
} from "../domain/feedback-schema";

export {
  PROMPT_VERSION,
  type GradeSpeakingInput,
  type GradeWritingInput,
  type RewriteInput,
  type RewriteResult,
  type SpeakingResult,
  type WritingResult,
} from "../domain/feedback-schema";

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
  kind: WRITING_JOB,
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
  kind: SPEAKING_JOB,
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
  kind: REWRITE_JOB,
  schema: rewriteResultSchema,
  build: (input) => ({
    model: "light",
    system: `A Vietnamese IELTS learner rewrote one sentence to fix listed mistakes. For each issue decide if the rewrite fixes it (any correct fix counts, not only the suggested one; a new mistake does not count against old issues). Return JSON {"fixed": true when no issue remains, "remaining_issues": ids not fixed, "feedback": one short sentence${input.lang === "vi" ? " in Vietnamese" : ""}}.`,
    prompt: JSON.stringify({ original: input.original, issues: input.issues, rewrite: input.rewrite }),
  }),
};

registerHandler(gradeWriting);
registerHandler(gradeSpeaking);
