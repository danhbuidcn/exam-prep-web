import type { CardsView } from "@/features/writing-speaking";

type Result = {
  issues: { id: string; quote: string; fix: string; why: string; type: string; criterion: string }[];
  sentence_upgrades: { original: string; upgraded: string; keep_phrases?: { phrase: string; meaning_vi: string }[] }[];
  rephrase?: { phrase: string; count: number; alternatives: string[] }[];
};

export function sampleCards(skill: "writing" | "speaking", r: Result): CardsView {
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ");
  const cards: CardsView["cards"] = [];
  r.sentence_upgrades.forEach((u, i) => {
    const issues = r.issues.filter(
      (x) => norm(u.original).includes(norm(x.quote)) && x.criterion !== "pronunciation" && x.criterion !== "task",
    );
    if (issues.length)
      cards.push({
        kind: "sentence",
        key: `s${i}`,
        feedbackId: "sample",
        old: false,
        criterion: issues[0].criterion,
        original: u.original,
        issues,
        upgraded: u.upgraded,
        keepPhrases: u.keep_phrases ?? [],
        start: i === 0,
        last: null,
        revealed: false,
      });
  });
  (r.rephrase ?? []).slice(0, 1).forEach((p, i) =>
    cards.push({
      kind: "vocab",
      key: `v${i}`,
      feedbackId: "sample",
      old: false,
      phrase: p.phrase,
      count: p.count,
      alternatives: p.alternatives,
    }),
  );
  return { skill, cards, canCheck: false, aiAvailable: false };
}
