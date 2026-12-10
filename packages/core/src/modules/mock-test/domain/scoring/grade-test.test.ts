import { describe, expect, it } from "vitest";
import type { TestBody } from "@exam-prep/shared";
import { gradeAttempt, guessReason } from "./grade-test";

const body: TestBody = {
  sections: [
    {
      partNumber: 1,
      title: "P1",
      questionFrom: 1,
      questionTo: 4,
      paragraphs: [{ label: "A", text: "The museum opens at nine and has a large garden." }],
      groups: [
        {
          id: "g1",
          sortOrder: 1,
          type: "sentence_completion",
          instructions: "ONE WORD",
          wordLimit: 1,
          questions: [
            { id: "q1", number: 1, prompt: "Opens at ___", answers: ["nine", "9"], keywords: ["opens"] },
            { id: "q2", number: 2, prompt: "Has a big ___", answers: ["garden"], paraphrasePairs: [{ question: "big", passage: "large" }] },
          ],
        },
        {
          id: "g2",
          sortOrder: 2,
          type: "multiple_choice",
          instructions: "Choose TWO",
          questions: [
            {
              id: "q3",
              number: 3,
              prompt: "Which two?",
              choices: [
                { key: "A", text: "a" },
                { key: "B", text: "b" },
                { key: "C", text: "c" },
              ],
              answers: ["A", "C"],
              selectCount: 2,
            },
          ],
        },
      ],
    },
    {
      partNumber: 2,
      title: "P2",
      questionFrom: 5,
      questionTo: 5,
      groups: [
        {
          id: "g3",
          sortOrder: 1,
          type: "short_answer",
          instructions: "",
          wordLimit: 2,
          questions: [{ id: "q5", number: 5, prompt: "?", answers: ["tea"] }],
        },
      ],
    },
  ],
};

describe("gradeAttempt", () => {
  it("scores each question, counts choose-2 as 2 points, and totals per part", () => {
    const r = gradeAttempt(body, { q1: { value: "9" }, q2: { value: "park" }, q3: { value: ["C", "A"] }, q5: { value: "" } });
    expect(r.rawScore).toBe(1 + 0 + 2 + 0);
    expect(r.maxScore).toBe(1 + 1 + 2 + 1);
    expect(r.parts.map((p) => [p.partNumber, p.score, p.max])).toEqual([
      [1, 3, 4],
      [2, 0, 1],
    ]);
    expect(r.questions.find((q) => q.id === "q2")).toMatchObject({ points: 0, max: 1 });
  });

  it("limits scoring to the chosen parts", () => {
    const r = gradeAttempt(body, { q1: { value: "nine" }, q5: { value: "tea" } }, [2]);
    expect(r.rawScore).toBe(1);
    expect(r.maxScore).toBe(1);
    expect(r.parts).toHaveLength(1);
  });
});

describe("guessReason", () => {
  const unknown = new Set(["opens"]);
  const q = (over: object) => ({ id: "x", number: 1, prompt: "p", answers: ["a"], ...over });
  it("blank → time_out", () => {
    expect(guessReason(q({}), undefined, { unknownWords: unknown })).toBe("time_out");
    expect(guessReason(q({}), { value: " " }, { unknownWords: unknown })).toBe("time_out");
  });
  it("an unlearned keyword → unknown_word", () => {
    expect(guessReason(q({ keywords: ["opens"] }), { value: "x" }, { unknownWords: unknown })).toBe("unknown_word");
  });
  it("a paraphrase pair → paraphrase", () => {
    expect(guessReason(q({ paraphrasePairs: [{ question: "big", passage: "large" }] }), { value: "x" }, { unknownWords: unknown })).toBe(
      "paraphrase",
    );
  });
  it("otherwise → trap", () => {
    expect(guessReason(q({}), { value: "x" }, { unknownWords: unknown })).toBe("trap");
  });
  it("the learner's own reason wins", () => {
    expect(guessReason(q({ keywords: ["opens"] }), { value: "x", reason: "trap" }, { unknownWords: unknown })).toBe("trap");
  });
});
