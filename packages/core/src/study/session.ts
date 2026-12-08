export interface QueueItem {
  key: string;
}

export function advanceQueue<T extends QueueItem>(queue: T[], correct: boolean, requeued: Set<string>): T[] {
  const [head, ...rest] = queue;
  if (!head) return [];
  if (!correct && !requeued.has(head.key)) {
    requeued.add(head.key);
    return [...rest, head];
  }
  return rest;
}

const CEFR = ["A1", "A2", "B1", "B2", "C1", "C2"];

export interface ChoiceWord {
  id: string;
  lemma: string;
  pos: string;
  cefr: string | null;
  meaningVi: string | null;
}

export function pickDistractors(target: ChoiceWord, pool: ChoiceWord[], count = 3, seed = 0): ChoiceWord[] {
  const level = (w: ChoiceWord) => CEFR.indexOf(w.cefr ?? "B1");
  const candidates = pool.filter(
    (w) => w.id !== target.id && w.lemma !== target.lemma && w.meaningVi && w.meaningVi !== target.meaningVi,
  );
  const score = (w: ChoiceWord, i: number) =>
    (w.pos === target.pos ? 0 : 10) + Math.abs(level(w) - level(target)) + ((i * 7 + seed) % 13) / 100;
  const ranked = candidates.map((w, i) => ({ w, s: score(w, i) })).sort((a, b) => a.s - b.s);
  const picked: ChoiceWord[] = [];
  for (const { w } of ranked) {
    if (picked.length >= count) break;
    if (!picked.some((p) => p.meaningVi === w.meaningVi)) picked.push(w);
  }
  return picked;
}


export const GRAMMAR_TIERS = ["a1a2", "foundation", "developing", "advanced"] as const;
export type GrammarTier = (typeof GRAMMAR_TIERS)[number];

export function startTier(band: number | null | undefined): GrammarTier {
  return band == null || band < 4 ? "a1a2" : "foundation";
}

export function passesTier(correct: number, total: number): boolean {
  return total > 0 && correct / total >= 0.8;
}

export function nextTier(tier: GrammarTier): GrammarTier | null {
  return GRAMMAR_TIERS[GRAMMAR_TIERS.indexOf(tier) + 1] ?? null;
}
