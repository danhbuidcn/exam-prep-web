import { gradeSpeaking, gradeWriting, PROMPT_VERSION } from "./infrastructure/ai-handlers";
import { DemoProvider } from "../../platform/ai/demo-ai-provider";
import { finalizeSpeaking, finalizeWriting } from "./domain/finalize";
import { grammarTopicFor } from "./domain/grammar-map";
import { speechMetrics } from "./domain/metrics";
import { FIXTURE_ANSWERS, fixtureTranscriber } from "./speech";
import { countWords, splitSentences } from "./domain/text";

const SAMPLE_PROMPT =
  "Some people think that university education should be free for all students. Others think that students should pay for it. To what extent do you agree or disagree?";
const SAMPLE_TEXT = [
  "Nowadays, many people believe that the government should pay for university education.",
  "I partly agree with this view, because free education help poor students but it also have some problems.",
  "Firstly, a lot of talented students from low-income families can not afford the tuition fees.",
  "If university is free, they will have chance to study and get good job in the future.",
  "However, the government have to spend a huge amount of money for this.",
  "As a result, there might be less money for hospitals and roads, which is also important.",
  "In my opinion, students should pay a small part of the fee, so they will study more seriously.",
  "In conclusion, free university is good idea but it must have a limit.",
].join(" ");

const QUESTIONS = [
  { part: 1, q: "Do you work or are you a student?" },
  { part: 1, q: "What do you like most about your hometown?" },
  { part: 2, q: "Describe a place you visited that you really liked." },
  { part: 3, q: "Why do people like to travel to other countries?" },
];

let cached: { writing: unknown; speaking: unknown } | null = null;

export async function feedbackSamples() {
  if (cached) return cached;
  const ai = new DemoProvider();
  const sentences = splitSentences(SAMPLE_TEXT);
  const wordCount = countWords(SAMPLE_TEXT);
  const wInput = {
    promptVersion: PROMPT_VERSION,
    task: 2 as const,
    variant: "academic" as const,
    type: "Opinion",
    prompt: SAMPLE_PROMPT,
    visual: null,
    minWords: 250,
    wordCount,
    sentences,
    lang: "vi" as const,
  };
  const wRaw = await ai.generateJson({ ...gradeWriting.build(wInput), schema: gradeWriting.schema, kind: "grade_writing" });
  const w = finalizeWriting(wRaw, { text: SAMPLE_TEXT, sentences, wordCount });

  const answers = await Promise.all(
    QUESTIONS.map(async (x, index) => {
      const local = FIXTURE_ANSWERS[x.part].length > 1 ? (x.part === 1 ? index : 0) : 0;
      const t = await fixtureTranscriber.transcribe(new Uint8Array(), {
        mimeType: "audio/webm",
        durationMs: 0,
        part: x.part,
        index: local,
      });
      return { index, part: x.part, question: x.q, transcript: t.text, words: t.words, metrics: speechMetrics(t.words) };
    }),
  );
  const sInput = {
    promptVersion: PROMPT_VERSION,
    parts: [1, 2, 3],
    lang: "vi" as const,
    answers: answers.map((a) => ({
      index: a.index,
      part: a.part,
      question: a.question,
      transcript: a.transcript,
      metrics: { wpm: a.metrics.wpm, pauses: a.metrics.pauses, fillers: 0, confidence: a.metrics.confidence },
    })),
  };
  const sRaw = await ai.generateJson({ ...gradeSpeaking.build(sInput), schema: gradeSpeaking.schema, kind: "grade_speaking" });
  const s = finalizeSpeaking(sRaw, answers);

  cached = {
    writing: {
      attempt: {
        id: "sample",
        testId: "sample",
        testName: "Writing Test",
        scope: "task",
        status: "submitted",
        submittedAt: null,
        module: "academic",
      },
      testBand: null,
      tasks: [
        {
          task: 2,
          submissionId: "sample",
          text: SAMPLE_TEXT,
          sentences,
          wordCount,
          state: "done",
          failReason: null,
          prompt: {
            id: "sample",
            task: 2,
            variant: "academic",
            type: "Opinion",
            tone: null,
            topic: null,
            text: SAMPLE_PROMPT,
            chart: null,
            imagePath: null,
            imageAlt: null,
            minWords: 250,
            minutes: 40,
          },
          feedback: {
            id: "sample",
            overall: w.bands.overall,
            result: { ...w, issues: w.issues.map((i) => ({ ...i, grammarTopic: grammarTopicFor(i.type) })) },
          },
        },
      ],
    },
    speaking: {
      attempt: {
        id: "sample",
        kind: "test",
        testId: null,
        name: "Speaking Test",
        parts: [1, 2, 3],
        status: "submitted",
        submittedAt: null,
      },
      state: "done",
      failReason: null,
      answers: answers.map((a) => ({
        index: a.index,
        part: a.part,
        question: a.question,
        cue: null,
        status: "transcribed",
        transcript: a.transcript,
        words: a.words,
        metrics: a.metrics,
        durationMs: null,
        hasAudio: false,
      })),
      feedback: {
        id: "sample",
        overall: s.bands.overall,
        result: { ...s, issues: s.issues.map((i) => ({ ...i, grammarTopic: grammarTopicFor(i.type) })) },
      },
    },
  };
  return cached;
}
