import type { SpeakingResult, WritingResult } from "./feedback-schema";

export type AnyResult = WritingResult | SpeakingResult;
export type FeedbackRow = { id: string; skill: "writing" | "speaking"; created_at: string; result: AnyResult };

export type CardIssue = { id: string; quote: string; fix: string; why: string; type: string; criterion: string };
export type RewriteCard =
  | {
      kind: "sentence";
      key: string;
      feedbackId: string;
      old: boolean;
      criterion: string;
      original: string;
      issues: CardIssue[];
      upgraded: string;
      keepPhrases: { phrase: string; meaning_vi: string }[];
      start: boolean;
      last: { fixedCount: number; total: number; remaining: string[]; feedback: string; mode: "typed" | "spoken" } | null;
      revealed: boolean;
    }
  | { kind: "vocab"; key: string; feedbackId: string; old: false; phrase: string; count: number; alternatives: string[] };

export const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ");

export function buildCards(fb: FeedbackRow, old: boolean): RewriteCard[] {
  const r = fb.result;
  const upgrades = r.sentence_upgrades as { original: string; upgraded: string; keep_phrases: { phrase: string; meaning_vi: string }[] }[];
  const cards: RewriteCard[] = [];
  upgrades.forEach((u, i) => {
    const issues = (r.issues as CardIssue[]).filter(
      (x) => norm(u.original).includes(norm(x.quote)) && x.criterion !== "pronunciation" && x.criterion !== "task",
    );
    if (!issues.length) return;
    cards.push({
      kind: "sentence",
      key: `s${i}`,
      feedbackId: fb.id,
      old,
      criterion: issues[0].criterion,
      original: u.original,
      issues: issues.map((x) => ({ id: x.id, quote: x.quote, fix: x.fix, why: x.why, type: x.type, criterion: x.criterion })),
      upgraded: u.upgraded,
      keepPhrases: u.keep_phrases ?? [],
      start: false,
      last: null,
      revealed: false,
    });
  });
  return cards;
}

export type RewriteAttemptRow = {
  feedback_id: string;
  card_key: string;
  input_mode: "typed" | "spoken";
  fixed_count: number;
  total: number;
  revealed: boolean;
  xp_awarded: boolean;
  created_at: string;
  text: string | null;
};

export function applyHistory(
  cards: RewriteCard[],
  history: RewriteAttemptRow[],
  remaining: Map<string, { remaining: string[]; feedback: string }>,
) {
  for (const c of cards) {
    if (c.kind !== "sentence") continue;
    const rows = history.filter((h) => h.feedback_id === c.feedbackId && h.card_key === c.key);
    c.revealed = rows.some((h) => h.revealed);
    const last = [...rows].reverse().find((h) => !h.revealed);
    if (last) {
      const extra = remaining.get(`${c.feedbackId}:${c.key}`);
      c.last = {
        fixedCount: last.fixed_count,
        total: last.total,
        remaining: extra?.remaining ?? [],
        feedback: extra?.feedback ?? "",
        mode: last.input_mode,
      };
    }
  }
}

export const isDone = (c: RewriteCard) => c.kind === "sentence" && c.last !== null && c.last.fixedCount >= c.last.total;
