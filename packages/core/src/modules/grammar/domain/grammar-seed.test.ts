import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { gradeGrammarAnswer } from "../../study";

const seed = path.resolve(__dirname, "../../../../../../content/seed");

const read = (file: string) => JSON.parse(readFileSync(file, "utf8"));

interface Exercise {
  type: "recognition" | "fill" | "correct" | "transform";
  prompt: string;
  options?: string[];
  answers: string[];
  already_correct?: boolean;
  explanation_vi: string;
  explanation_en?: string;
}

interface Lesson {
  slug: string;
  name_en: string;
  name_vi: string;
  focus: string;
  content_vi: string;
  content_en: string;
  high_band_examples: string[];
  exercises: Exercise[];
  check: { prompt: string; options: string[]; answer: number };
}

const catalog = read(path.join(seed, "grammar/tiers.json")) as {
  tiers: { code: string; topics: { slug: string; lessons: number }[] }[];
};

function exerciseProblems(e: Exercise): string[] {
  const out: string[] = [];
  if (!e.prompt?.trim()) out.push("empty prompt");
  if (!e.explanation_vi?.trim()) out.push("missing explanation_vi");
  if (!Array.isArray(e.answers) || e.answers.length === 0) out.push("no answers");
  if (e.type === "recognition") {
    if (e.options?.length !== 4) out.push("recognition needs 4 options");
    if (!/^[A-D]$/.test(e.answers?.[0] ?? "")) out.push('recognition answer must be "A"–"D"');
    if (new Set(e.options).size !== e.options?.length) out.push("duplicate options");
  } else {
    if (e.options) out.push("only recognition has options");
    for (const a of e.answers ?? []) if (gradeGrammarAnswer(a, e.answers) !== "correct") out.push(`answer not self-matching: ${a}`);
  }
  if (e.type === "fill" && !e.prompt.includes("___")) out.push("fill prompt needs ___");
  if (e.type === "correct") {
    const promptIsAnswer = e.answers.some((a) => gradeGrammarAnswer(e.prompt, [a]) === "correct");
    if (e.already_correct && !promptIsAnswer) out.push("already_correct: answers must contain the prompt sentence");
    if (!e.already_correct && promptIsAnswer) out.push("wrong sentence equals an answer (set already_correct?)");
  }
  return out;
}

describe("grammar content", () => {
  const topics = catalog.tiers.flatMap((t) => t.topics.filter((p) => p.lessons > 0).map((p) => ({ tier: t.code, ...p })));
  const present = topics.filter((t) => existsSync(path.join(seed, "grammar", t.tier, `${t.slug}.json`)));

  it.each(present.map((t) => [`${t.tier}/${t.slug}`, t] as const))("%s is valid", (_name, t) => {
    const file = read(path.join(seed, "grammar", t.tier, `${t.slug}.json`)) as { slug: string; lessons: Lesson[] };
    expect(file.slug).toBe(t.slug);
    expect(file.lessons).toHaveLength(t.lessons);
    const problems: string[] = [];
    const short = t.tier === "a1a2";
    const order = short ? { recognition: 5, fill: 5, correct: 5, transform: 5 } : { recognition: 8, fill: 7, correct: 6, transform: 6 };
    const expected = Object.entries(order).flatMap(([type, n]) => Array(n).fill(type));
    file.lessons.forEach((l, li) => {
      const where = `lesson ${li + 1}`;
      expect(l.slug, where).toBe(String(li + 1));
      for (const k of ["name_en", "name_vi", "focus", "content_vi", "content_en"] as const)
        if (!l[k]?.trim()) problems.push(`${where}: missing ${k}`);
      if (l.high_band_examples?.length !== 4) problems.push(`${where}: needs 4 high_band_examples`);
      if (l.exercises.map((e) => e.type).join() !== expected.join())
        problems.push(`${where}: exercise types/order must be ${JSON.stringify(order)}`);
      l.exercises.forEach((e, ei) => exerciseProblems(e).forEach((p) => problems.push(`${where} ex ${ei + 1}: ${p}`)));
      const c = l.check;
      if (!c || c.options?.length !== 4 || !(c.answer >= 0 && c.answer <= 3) || !c.prompt)
        problems.push(`${where}: check question needs prompt, 4 options, answer 0–3`);
      const prompts = l.exercises.map((e) => e.prompt);
      if (new Set(prompts).size !== prompts.length) problems.push(`${where}: duplicate prompts`);
    });
    expect(problems).toEqual([]);
  });

  it("every ready topic has its file", () => {
    expect(topics.filter((t) => !present.includes(t)).map((t) => `${t.tier}/${t.slug}`)).toEqual([]);
  });
});
