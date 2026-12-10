import { registerHandler, type JobHandler } from "../../../platform/ai/ai-jobs";
import { EXAM_ANSWER_JOB, examAnswerSchema, wordsPerMinute, type ExamAnswerDraft, type ExamAnswerInput } from "../domain/examiner";
import { SPEAKING_GUIDE, langNote } from "./ai-handlers";

export const gradeExamAnswer: JobHandler<ExamAnswerInput, ExamAnswerDraft> = {
  kind: EXAM_ANSWER_JOB,
  schema: examAnswerSchema,
  build: (input) => ({
    model: "light",
    system: `You are a kind, fair IELTS Speaking examiner. A Vietnamese learner answered one question in Part ${input.part}; you only have the transcript of the speech (ignore missing punctuation) and the speaking speed. Grade with half bands (0-9, step 0.5).
${SPEAKING_GUIDE}
Pronunciation can only be estimated from the transcript: be careful and mention that in its tip when unsure.
Return only JSON: {"bands": {"fluency", "lexical", "grammar", "pronunciation"}, "comment": ONE short sentence, the most useful thing to fix, "better_answer": the learner's own answer said better (about band +1, same ideas, same length, spoken style), "mispronounced": up to 5 words from the transcript Vietnamese learners often say wrongly [{"word": exact word from the transcript, "ipa": "/…/", "tip": a few words}] (empty when none)}.
${langNote(input.lang)}`,
    prompt: JSON.stringify({
      part: input.part,
      question: input.question,
      transcript: input.transcript,
      words_per_minute: wordsPerMinute(input.transcript, input.durationMs),
    }),
  }),
};
registerHandler(gradeExamAnswer);
