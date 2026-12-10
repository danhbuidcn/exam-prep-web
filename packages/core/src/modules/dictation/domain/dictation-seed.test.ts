import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { dictationWords } from "../../study";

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
