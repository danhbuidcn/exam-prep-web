import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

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
