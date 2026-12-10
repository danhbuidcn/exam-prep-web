import { AppError } from "@exam-prep/shared";
import type { UserContext } from "../../../platform/user-context";
import { type SpeakingResult, type WritingResult } from "../infrastructure/ai-handlers";
import { check } from "../jobs-state";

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

export type AttemptRow = {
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

export async function cardHistory(ctx: UserContext, feedbackIds: string[]): Promise<AttemptRow[]> {
  if (!feedbackIds.length) return [];
  return check<AttemptRow[]>(
    await ctx.db
      .from("rewrite_attempts")
      .select("feedback_id, card_key, input_mode, fixed_count, total, revealed, xp_awarded, created_at, text")
      .in("feedback_id", feedbackIds)
      .order("created_at"),
  );
}

export function applyHistory(
  cards: RewriteCard[],
  history: AttemptRow[],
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

export async function readFeedback(ctx: UserContext, id: string): Promise<FeedbackRow> {
  const fb = check<FeedbackRow | null>(await ctx.db.from("feedback").select("id, skill, created_at, result").eq("id", id).maybeSingle());
  if (!fb) throw new AppError("feedback_not_found");
  return fb;
}
