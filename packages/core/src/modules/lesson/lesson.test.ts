import { describe, expect, it } from "vitest";
import { finishLesson, openAnswerRequest } from "./application/practice-lesson";
import { lessonsIn, flattenSteps } from "./domain/catalog";

const lesson = lessonsIn().find((candidate) => flattenSteps(candidate).some((flat) => flat.step.kind === "open"))!;
const open = flattenSteps(lesson).find((flat) => flat.step.kind === "open")!.step;

describe("lesson practice", () => {
  it("builds the AI request for an open answer, trimmed and capped", () => {
    const request = openAnswerRequest({ code: lesson.code, exerciseId: open.id, answer: `  ${"a".repeat(700)} ` });
    expect(request.answer).toHaveLength(600);
    expect(() => openAnswerRequest({ code: lesson.code, exerciseId: "missing", answer: "x" })).toThrow();
  });

  it("pays lesson XP through the awarder and rejects an unknown lesson", async () => {
    const paid: string[] = [];
    const xp = { awardLessonOnce: async (code: string) => (paid.includes(code) ? 0 : (paid.push(code), 30)) };
    expect(await finishLesson(xp, lesson.code)).toEqual({ xp: 30 });
    expect(await finishLesson(xp, lesson.code)).toEqual({ xp: 0 });
    await expect(finishLesson(xp, "nope")).rejects.toMatchObject({ code: "lesson_not_found" });
  });
});
