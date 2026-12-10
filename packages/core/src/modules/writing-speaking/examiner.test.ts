import { beforeEach, describe, expect, it } from "vitest";
import { FakeProvider } from "../../platform/ai/fake-ai-provider";
import { askNow } from "../../platform/ai/ai-jobs";
import { memoryStore, setStore } from "../../platform/ai/ai-job-store";
import { DemoProvider } from "../../platform/ai/demo-ai-provider";
import { examAnswerSchema, gradeExamAnswer, gradeExamAnswerNow, planExam, summarizeExam } from "./examiner";
import type { SpeakingPrompt, SpeakingTest } from "./domain/prompts";

const prompt = (part: 1 | 2 | 3, id: string, qs: string[], cue = false): SpeakingPrompt => ({
  id,
  version: 1,
  test_id: "t1",
  test_name: "Test 1",
  part,
  topic: id,
  category: null,
  examiner_intro: part === 1 ? "Let's talk about you." : null,
  questions: qs.map((text) => ({ text })),
  cue_card: cue ? { title: "Describe a trip", bullets: ["where", "when"] } : null,
  impromptu: false,
  toolkit: null,
  sort_order: 0,
});
const test: SpeakingTest = {
  id: "t1",
  name: "Test 1",
  part1: [prompt(1, "work", ["Do you work?", "Why?", "Do you like it?"]), prompt(1, "home", ["Where do you live?"])],
  part2: prompt(2, "trip", [], true),
  part3: prompt(3, "travel", ["Why do people travel?", "Is tourism good?"]),
};

describe("planExam", () => {
  it("full round goes Part 1 → 2 → 3 with timing", () => {
    const plan = planExam(test, "full");
    expect(plan.questions.map((q) => q.part)).toEqual([1, 1, 1, 1, 2, 3, 3]);
    expect(plan.questions.map((q) => q.index)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(plan.questions[4]).toMatchObject({ text: "Describe a trip", prepSeconds: 60, speakSeconds: 120 });
  });
  it("quick round is 3 questions: 2 of Part 1, 1 of Part 3", () => {
    const plan = planExam(test, "quick");
    expect(plan.questions.map((q) => [q.part, q.text])).toEqual([
      [1, "Do you work?"],
      [1, "Why?"],
      [3, "Why do people travel?"],
    ]);
    expect(plan.questions.map((q) => q.index)).toEqual([0, 1, 2]);
  });
});

const good = {
  bands: { fluency: 6, lexical: 6.5, grammar: 5.5, pronunciation: 6 },
  comment: "Add an example.",
  better_answer: "Better.",
  mispronounced: [{ word: "university", ipa: "/x/", tip: "stress" }],
};
const input = {
  part: 1 as const,
  question: "Do you work?",
  transcript: "I work in a small company and I like my job a lot.",
  durationMs: 9000,
  lang: "vi" as const,
};

describe("gradeExamAnswerNow", () => {
  beforeEach(() => {
    setStore(memoryStore());
    process.env.AI_DAILY_LIMIT = "80";
    process.env.AI_PROVIDER = "fake";
  });
  it("grades with the provider and adds the overall band", async () => {
    const out = await gradeExamAnswerNow("u1", input);
    expect(out.status).toBe("done");
    if (out.status === "done") expect(examAnswerSchema.safeParse(out.result).success).toBe(true);
  });
  it("a too short transcript costs no AI call", async () => {
    expect(await gradeExamAnswerNow("u1", { ...input, transcript: "yes ok" })).toEqual({ status: "too_short" });
  });
  it("over the daily limit → quota with the scope", async () => {
    process.env.AI_DAILY_LIMIT = "0";
    expect(await gradeExamAnswerNow("u1", input)).toEqual({ status: "quota", scope: "global" });
  });
  it("the prompt carries the question, transcript and speed; the result is the provider's", async () => {
    const provider = new FakeProvider(good);
    const res = await askNow(gradeExamAnswer, input, "u2", { provider });
    expect(res).toMatchObject({ status: "done", result: { comment: "Add an example." } });
    expect(JSON.parse(gradeExamAnswer.build(input).prompt)).toMatchObject({ question: "Do you work?", words_per_minute: 87 });
  });
  it("the demo provider answers in the schema", async () => {
    const r = await new DemoProvider().generateJson({ prompt: JSON.stringify(input), schema: examAnswerSchema, kind: "examiner_answer" });
    expect(r.bands.fluency).toBeGreaterThan(0);
  });
});

describe("summarizeExam", () => {
  it("averages each criterion, picks the weakest as focus, lists words once", () => {
    const weak = {
      ...good,
      bands: { fluency: 5, lexical: 5, grammar: 4.5, pronunciation: 5 },
      comment: "Fix tenses.",
      mispronounced: [
        { word: "University", tip: "" },
        { word: "comfortable", tip: "" },
      ],
    };
    const s = summarizeExam([
      { part: 1, question: "a", result: good },
      { part: 3, question: "b", result: weak },
    ]);
    expect(s.bands).toEqual({ fluency: 5.5, lexical: 6, grammar: 5, pronunciation: 5.5 });
    expect(s.overall).toBe(5.5);
    expect(s.focus).toEqual({ criterion: "grammar", comment: "Fix tenses." });
    expect(s.mispronounced.map((m) => m.word)).toEqual(["university", "comfortable"]);
    expect(s.answers).toHaveLength(2);
  });
});
