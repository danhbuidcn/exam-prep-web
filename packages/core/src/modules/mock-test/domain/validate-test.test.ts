import { describe, expect, it } from "vitest";
import type { TestBody, TestSection } from "@exam-prep/shared";
import { sectionText, validateTestBody } from "./validate-test";

const q = (number: number, extra: object = {}) => ({
  id: `q${number}`,
  number,
  prompt: "p",
  answers: ["a"],
  explanation: "because",
  evidenceSpan: { sectionIndex: 0, start: 0, end: 4, text: "Dogs" },
  ...extra,
});

function reading(): TestBody {
  const sec = (partNumber: number, from: number, to: number): TestSection => ({
    partNumber,
    title: `P${partNumber}`,
    questionFrom: from,
    questionTo: to,
    paragraphs: [{ label: "A", text: "Dogs bark." }],
    groups: [
      {
        id: `g${partNumber}`,
        sortOrder: 1,
        type: "short_answer",
        instructions: "x",
        questions: Array.from({ length: to - from + 1 }, (_, i) =>
          q(from + i, { id: `r${from + i}`, evidenceSpan: { sectionIndex: partNumber - 1, start: 0, end: 4, text: "Dogs" } }),
        ),
      },
    ],
  });
  return { sections: [sec(1, 1, 13), sec(2, 14, 26), sec(3, 27, 40)] };
}

describe("validateTestBody", () => {
  it("accepts a complete 40-question reading body", () => {
    expect(validateTestBody(reading(), "reading")).toEqual([]);
  });
  it("sectionText joins paragraphs (reading) or transcript lines (listening)", () => {
    expect(
      sectionText({
        partNumber: 1,
        title: "",
        questionFrom: 1,
        questionTo: 1,
        groups: [],
        paragraphs: [
          { label: "A", text: "one" },
          { label: "B", text: "two" },
        ],
      }),
    ).toBe("one\n\ntwo");
    expect(
      sectionText({
        partNumber: 1,
        title: "",
        questionFrom: 1,
        questionTo: 1,
        groups: [],
        transcript: [
          { speaker: "A", text: "hi" },
          { speaker: "B", text: "yo" },
        ],
      }),
    ).toBe("hi\n\nyo");
  });
  it("reports a wrong section count", () => {
    const b = reading();
    b.sections.pop();
    expect(validateTestBody(b, "reading").join("|")).toContain("3 sections");
  });
  it("reports a gap or overlap in question numbers", () => {
    const b = reading();
    b.sections[0].groups[0].questions[3].number = 99;
    expect(validateTestBody(b, "reading").join("|")).toMatch(/number/);
  });
  it("reports duplicate ids", () => {
    const b = reading();
    b.sections[1].groups[0].questions[0].id = "r1";
    expect(validateTestBody(b, "reading").join("|")).toContain("duplicate id r1");
  });
  it("reports a missing answer, explanation or evidence", () => {
    const b = reading();
    const first = b.sections[0].groups[0].questions[0];
    first.answers = [];
    delete first.explanation;
    delete first.evidenceSpan;
    const msg = validateTestBody(b, "reading").join("|");
    expect(msg).toContain("no answer");
    expect(msg).toContain("no explanation");
    expect(msg).toContain("no evidence");
  });
  it("reports evidence that does not match the section text", () => {
    const b = reading();
    b.sections[0].groups[0].questions[0].evidenceSpan = { sectionIndex: 0, start: 0, end: 4, text: "Cats" };
    expect(validateTestBody(b, "reading").join("|")).toContain("evidence text");
  });
  it("choose-2 needs 2 answers and uses 2 numbers", () => {
    const b = reading();
    const g = b.sections[0].groups[0];
    g.questions = [q(1, { selectCount: 2, answers: ["A"], id: "m1" }), ...g.questions.slice(2)];
    expect(validateTestBody(b, "reading").join("|")).toContain("needs 2 answers");
  });
  it("listening needs 4 sections and a transcript in each", () => {
    expect(validateTestBody(reading(), "listening").join("|")).toContain("4 sections");
  });
});
