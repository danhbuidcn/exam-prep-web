import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { dictationWords, gradeGrammarAnswer } from "../../study";

const seed = path.resolve(__dirname, "../../../../../../content/seed");
const read = (file: string) => JSON.parse(readFileSync(file, "utf8"));
const TOPICS = [
  "family",
  "education",
  "work",
  "health",
  "environment",
  "technology",
  "travel",
  "food",
  "shopping",
  "sports",
  "home",
  "society",
];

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

describe("dictation content", () => {
  const dir = path.join(seed, "dictation");
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")) : [];

  it.each(files)("%s is valid", (f) => {
    const d = read(path.join(dir, f));
    const problems: string[] = [];
    if (!d.title?.trim() || !d.title_vi?.trim()) problems.push("missing title / title_vi");
    if (!["A1", "A2", "B1"].includes(d.cefr)) problems.push("cefr must be A1, A2 or B1");
    if (!TOPICS.includes(d.topic)) problems.push(`topic must be one of ${TOPICS.join(", ")}`);
    if (d.sentences?.length !== 8) problems.push("needs 8 sentences");
    d.sentences?.forEach((s: { text: string; blanks: number[]; vi: string }, i: number) => {
      const words = dictationWords(s.text ?? "");
      if (words.length < 4) problems.push(`sentence ${i + 1}: too short`);
      if (!s.vi?.trim()) problems.push(`sentence ${i + 1}: missing vi`);
      if (!Array.isArray(s.blanks) || s.blanks.length < 2 || s.blanks.length > 5) problems.push(`sentence ${i + 1}: 2–5 blanks`);
      if (s.blanks?.some((b) => !Number.isInteger(b) || b < 0 || b >= words.length))
        problems.push(`sentence ${i + 1}: blank index out of range`);
    });
    expect(problems).toEqual([]);
  });

  it("every sentence has its audio file (scripts/gen-dictation-audio.sh), named without the text", () => {
    const missing: string[] = [];
    for (const f of files) {
      const slug = f.replace(/\.json$/, "");
      read(path.join(dir, f)).sentences.forEach((s: { text: string }, n: number) => {
        const name = `${n}-${createHash("sha1").update(s.text, "utf8").digest("hex").slice(0, 10)}.mp3`;
        if (!existsSync(path.join(seed, "dictation-audio", slug, name))) missing.push(`${slug}/${name}`);
      });
    }
    expect(missing).toEqual([]);
  });

  it("has 30 lessons, 10 per level", () => {
    const levels = files.map((f) => read(path.join(dir, f)).cefr);
    expect(files).toHaveLength(30);
    for (const lv of ["A1", "A2", "B1"]) expect(levels.filter((l) => l === lv)).toHaveLength(10);
  });
});

describe("vocab extras content", () => {
  const file = (name: string) => path.join(seed, "vocab", name);

  it("collocations: 12 topics × 20", () => {
    const rows = read(file("collocations.json")) as { topic: string; phrase: string; meaning_vi: string; example: string; cefr: string }[];
    for (const t of TOPICS)
      expect(
        rows.filter((r) => r.topic === t),
        t,
      ).toHaveLength(20);
    expect(rows.every((r) => r.phrase && r.meaning_vi && r.example && ["A1", "A2", "B1", "B2"].includes(r.cefr))).toBe(true);
    expect(new Set(rows.map((r) => r.phrase)).size).toBe(rows.length);
  });

  it("phrasal verbs: 8 particles × 10", () => {
    const rows = read(file("phrasal-verbs.json")) as {
      phrase: string;
      verb: string;
      particle: string;
      type: string;
      register: string;
      formal_alt: string | null;
      senses: { definition_en: string; meaning_vi: string; example: string }[];
      freq_rank: number;
    }[];
    const particles = new Set(rows.map((r) => r.particle));
    expect(particles.size).toBe(8);
    for (const p of particles)
      expect(
        rows.filter((r) => r.particle === p),
        p,
      ).toHaveLength(10);
    for (const r of rows) {
      expect(r.phrase, r.phrase).toBe(`${r.verb} ${r.particle}`);
      expect(["separable", "inseparable", "intransitive"]).toContain(r.type);
      expect(["writing_ok", "speaking_only"]).toContain(r.register);
      if (r.register === "speaking_only") expect(r.formal_alt, r.phrase).toBeTruthy();
      expect(r.senses.length).toBeGreaterThan(0);
      expect(r.senses.every((s) => s.definition_en && s.meaning_vi && s.example)).toBe(true);
    }
  });

  it("ideas: 2 topics × 8, both sides", () => {
    const rows = read(file("ideas.json")) as {
      topic: string;
      side: string;
      claim: string;
      reason: string;
      example: string;
      explanation_vi: string;
      band: number;
      use_for: string[];
    }[];
    const topics = new Set(rows.map((r) => r.topic));
    expect(topics.size).toBe(2);
    for (const t of topics) {
      expect(TOPICS).toContain(t);
      const ofTopic = rows.filter((r) => r.topic === t);
      expect(ofTopic).toHaveLength(8);
      expect(ofTopic.filter((r) => r.side === "for").length).toBeGreaterThanOrEqual(3);
      expect(ofTopic.filter((r) => r.side === "against").length).toBeGreaterThanOrEqual(3);
    }
    expect(rows.every((r) => r.claim && r.reason && r.example && r.explanation_vi && r.band >= 5 && r.use_for.length > 0)).toBe(true);
  });
});
