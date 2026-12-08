import { quotaStatus } from "../../ai/budget";
import { aiAvailable, askNow } from "../../ai/jobs";
import { NotFoundError } from "../../errors";
import { awardXpOnce } from "../../progress/service";
import { sentenceCheck } from "../../study/ai-handlers";
import type { UserContext } from "../../user-context";
import { PROMPT_VERSION, rewriteCheck } from "../ai-handlers";
import { check, today, userLang } from "../jobs-state";
import { FeedbackRow, RewriteCard, applyHistory, buildCards, cardHistory, isDone, readFeedback } from "./cards";

/** Cards of one graded piece + up to 3 unfinished cards from earlier pieces of the same skill. */
export async function rewriteCards(ctx: UserContext, feedbackId: string) {
  const fb = await readFeedback(ctx, feedbackId);
  const earlier = check<FeedbackRow[]>(
    await ctx.db.from("feedback").select("id, skill, created_at, result").eq("skill", fb.skill).lt("created_at", fb.created_at).order("created_at", { ascending: false }).limit(5),
  );
  const own = buildCards(fb, false);
  const olds = earlier.flatMap((e) => buildCards(e, true));
  const history = await cardHistory(ctx, [fb.id, ...earlier.map((e) => e.id)]);
  applyHistory([...own, ...olds], history, new Map());
  const carried = olds.filter((c) => !isDone(c)).slice(0, 3);
  const most = Math.max(0, ...own.map((c) => (c.kind === "sentence" ? c.issues.length : 0)));
  const startCard = own.find((c) => c.kind === "sentence" && c.issues.length === most && !isDone(c));
  if (startCard && startCard.kind === "sentence") startCard.start = true;
  const vocab: RewriteCard[] = (fb.result.rephrase ?? []).slice(0, 2).map((r, i) => ({ kind: "vocab", key: `v${i}`, feedbackId: fb.id, old: false, phrase: r.phrase, count: r.count, alternatives: r.alternatives }));
  const canCheck = aiAvailable() && (await quotaStatus(today(), ctx.userId)) === "ok";
  return { skill: fb.skill, cards: [...own, ...carried, ...vocab], canCheck, aiAvailable: aiAvailable() };
}

export async function findCard(ctx: UserContext, feedbackId: string, key: string) {
  const fb = await readFeedback(ctx, feedbackId);
  if (key.startsWith("v")) {
    const r = (fb.result.rephrase ?? [])[Number(key.slice(1))];
    if (!r) throw new NotFoundError("Card not found");
    return { fb, card: { kind: "vocab" as const, phrase: r.phrase, alternatives: r.alternatives } };
  }
  const card = buildCards(fb, false).find((c) => c.key === key);
  if (!card || card.kind !== "sentence") throw new NotFoundError("Card not found");
  return { fb, card };
}

export type RewriteCheckResult =
  | { status: "done"; fixedCount: number; total: number; remaining: string[]; feedback: string; xp: number; upgraded: string; keepPhrases: { phrase: string; meaning_vi: string }[] }
  | { status: "quota" | "unavailable" | "failed" };

/** "Kiểm tra câu của tôi": AI checks which issues are fixed. All fixed the first time (and answer not shown) → +10 typed / +20 spoken. */
export async function checkRewrite(ctx: UserContext, feedbackId: string, key: string, input: { text: string; mode: "typed" | "spoken" }): Promise<RewriteCheckResult> {
  const { card } = await findCard(ctx, feedbackId, key);
  if (card.kind !== "sentence") throw new NotFoundError("Card not found");
  const ai = await askNow(rewriteCheck, { promptVersion: PROMPT_VERSION, original: card.original, issues: card.issues.map(({ id, quote, fix, why }) => ({ id, quote, fix, why })), rewrite: input.text.trim().slice(0, 600), lang: await userLang(ctx) }, ctx.userId);
  if (ai.status === "timeout") return { status: "failed" };
  if (ai.status !== "done") return { status: ai.status };
  const ids = new Set(card.issues.map((i) => i.id));
  const remaining = ai.result.remaining_issues.filter((id) => ids.has(id));
  const fixedCount = card.issues.length - remaining.length;
  const total = card.issues.length;
  const history = (await cardHistory(ctx, [feedbackId])).filter((h) => h.card_key === key);
  let xp = 0;
  const allFixed = fixedCount === total;
  if (allFixed && !history.some((h) => h.revealed || h.xp_awarded)) {
    const kind = input.mode === "spoken" ? "rewrite_spoken" : "rewrite_fixed";
    if (await awardXpOnce(ctx, kind, `${feedbackId}:${key}`)) xp = input.mode === "spoken" ? 20 : 10;
  }
  check(await ctx.db.from("rewrite_attempts").insert({ user_id: ctx.userId, feedback_id: feedbackId, card_key: key, input_mode: input.mode, text: input.text.slice(0, 2000), fixed_count: fixedCount, total, xp_awarded: xp > 0 }));
  return { status: "done", fixedCount, total, remaining, feedback: ai.result.feedback, xp, upgraded: card.upgraded, keepPhrases: card.keepPhrases };
}

/** "Xem đáp án": no AI, no XP (and no XP for this card afterwards). */
export async function revealRewrite(ctx: UserContext, feedbackId: string, key: string) {
  const { card } = await findCard(ctx, feedbackId, key);
  if (card.kind !== "sentence") throw new NotFoundError("Card not found");
  check(await ctx.db.from("rewrite_attempts").insert({ user_id: ctx.userId, feedback_id: feedbackId, card_key: key, input_mode: "typed", revealed: true, total: card.issues.length }));
  return { upgraded: card.upgraded, issues: card.issues, keepPhrases: card.keepPhrases };
}

/** Vocabulary card: "write 1 sentence using <phrase>" (same check as S3 "Đặt câu"). */
export async function checkVocabCard(ctx: UserContext, feedbackId: string, key: string, sentence: string) {
  const { card } = await findCard(ctx, feedbackId, key);
  if (card.kind !== "vocab") throw new NotFoundError("Card not found");
  const ai = await askNow(sentenceCheck, { word: card.alternatives[0] ?? card.phrase, sentence: sentence.trim().slice(0, 300) }, ctx.userId);
  if (ai.status !== "done") return { status: ai.status === "timeout" ? ("failed" as const) : ai.status };
  return { status: "done" as const, ...ai.result };
}
