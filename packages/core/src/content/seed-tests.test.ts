import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { TestBody } from "@exam-prep/shared";
import { gradeAttempt } from "../scoring/grade-test";
import { validateTestBody } from "./validate-test";

const dir = path.resolve(__dirname, "../../../../content/seed/ielts-tests");
const files = readdirSync(dir).filter((f) => f.endsWith(".json"));

type Seed = { id: string; skill: "listening" | "reading"; module: string | null; question_count: number; body: TestBody };

describe("sample IELTS tests in content/seed", () => {
  it("has the 5 sample tests", () => {
    expect(files.sort()).toEqual(["listening-1.json", "listening-2.json", "reading-1.json", "reading-2.json", "reading-3.json"]);
  });

  const seeds = files.map((f) => [f, JSON.parse(readFileSync(path.join(dir, f), "utf8")) as Seed] as const);
  it.each(seeds)("%s is a valid 40-question test", (_file, seed) => {
    expect(validateTestBody(seed.body, seed.skill)).toEqual([]);
    expect(seed.question_count).toBe(40);
    if (seed.skill === "reading") expect(["academic", "general"]).toContain(seed.module);
  });

  it.each(seeds)("%s: the listed answers score full marks", (_file, seed) => {
    const answers: Record<string, { value: string | string[] }> = {};
    for (const s of seed.body.sections) for (const g of s.groups) for (const q of g.questions) answers[q.id] = { value: (q.selectCount ?? 1) > 1 ? q.answers : q.answers[0] };
    expect(gradeAttempt(seed.body, answers).rawScore).toBe(40);
  });

  it("test ids are unique", () => {
    expect(new Set(seeds.map(([, s]) => s.id)).size).toBe(seeds.length);
  });
});
