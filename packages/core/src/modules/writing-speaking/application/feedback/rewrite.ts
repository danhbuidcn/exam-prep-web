import { AppError } from "@exam-prep/shared";
import { PROMPT_VERSION } from "../../domain/feedback-schema";
import { applyHistory, buildCards, isDone, type RewriteCard } from "../../domain/rewrite-cards";
import { aiReady, readFeedback, type FeedbackPorts } from "./feedback-ports";

const EARLIER_FEEDBACK = 5;

export async function rewriteCards(ports: FeedbackPorts, feedbackId: string) {
  const fb = await readFeedback(ports, feedbackId);
  const earlier = await ports.feedbacks.earlier(fb.skill, fb.created_at, EARLIER_FEEDBACK);
  const own = buildCards(fb, false);
  const olds = earlier.flatMap((e) => buildCards(e, true));
  const history = await ports.feedbacks.rewriteHistory([fb.id, ...earlier.map((e) => e.id)]);
  applyHistory([...own, ...olds], history, new Map());
  const carried = olds.filter((c) => !isDone(c)).slice(0, 3);
  const most = Math.max(0, ...own.map((c) => (c.kind === "sentence" ? c.issues.length : 0)));
  const startCard = own.find((c) => c.kind === "sentence" && c.issues.length === most && !isDone(c));
  if (startCard && startCard.kind === "sentence") startCard.start = true;
  const vocab: RewriteCard[] = (fb.result.rephrase ?? []).slice(0, 2).map((r, i) => ({
    kind: "vocab",
    key: `v${i}`,
    feedbackId: fb.id,
    old: false,
    phrase: r.phrase,
    count: r.count,
    alternatives: r.alternatives,
  }));
  return {
    skill: fb.skill,
    cards: [...own, ...carried, ...vocab],
    canCheck: await aiReady(ports),
    aiAvailable: await ports.jobs.aiAvailable(ports.userId),
  };
}

export async function findCard(ports: FeedbackPorts, feedbackId: string, key: string) {
  const fb = await readFeedback(ports, feedbackId);
  if (key.startsWith("v")) {
    const r = (fb.result.rephrase ?? [])[Number(key.slice(1))];
    if (!r) throw new AppError("card_not_found");
    return { fb, card: { kind: "vocab" as const, phrase: r.phrase, alternatives: r.alternatives } };
  }
  const card = buildCards(fb, false).find((c) => c.key === key);
  if (!card || card.kind !== "sentence") throw new AppError("card_not_found");
  return { fb, card };
}

export type RewriteCheckResult =
  | {
      status: "done";
      fixedCount: number;
      total: number;
      remaining: string[];
      feedback: string;
      xp: number;
      upgraded: string;
      keepPhrases: { phrase: string; meaning_vi: string }[];
    }
  | { status: "quota" | "unavailable" | "failed" };

export async function checkRewrite(
  ports: FeedbackPorts,
  feedbackId: string,
  key: string,
  input: { text: string; mode: "typed" | "spoken" },
): Promise<RewriteCheckResult> {
  const { card } = await findCard(ports, feedbackId, key);
  if (card.kind !== "sentence") throw new AppError("card_not_found");
  const ai = await ports.ai.checkRewrite(
    {
      promptVersion: PROMPT_VERSION,
      original: card.original,
      issues: card.issues.map(({ id, quote, fix, why }) => ({ id, quote, fix, why })),
      rewrite: input.text.trim().slice(0, 600),
      lang: await ports.jobs.lang(ports.userId),
    },
    ports.userId,
  );
  if (ai.status === "timeout") return { status: "failed" };
  if (ai.status !== "done") return { status: ai.status };
  const ids = new Set(card.issues.map((i) => i.id));
  const remaining = ai.result.remaining_issues.filter((id) => ids.has(id));
  const fixedCount = card.issues.length - remaining.length;
  const total = card.issues.length;
  const history = (await ports.feedbacks.rewriteHistory([feedbackId])).filter((h) => h.card_key === key);
  let xp = 0;
  const allFixed = fixedCount === total;
  if (allFixed && !history.some((h) => h.revealed || h.xp_awarded)) {
    const kind = input.mode === "spoken" ? "rewrite_spoken" : "rewrite_fixed";
    if (await ports.xp.awardOnce(kind, `${feedbackId}:${key}`)) xp = input.mode === "spoken" ? 20 : 10;
  }
  await ports.feedbacks.addRewriteAttempt(ports.userId, {
    feedback_id: feedbackId,
    card_key: key,
    input_mode: input.mode,
    text: input.text.slice(0, 2000),
    fixed_count: fixedCount,
    total,
    xp_awarded: xp > 0,
  });
  return {
    status: "done",
    fixedCount,
    total,
    remaining,
    feedback: ai.result.feedback,
    xp,
    upgraded: card.upgraded,
    keepPhrases: card.keepPhrases,
  };
}

export async function revealRewrite(ports: FeedbackPorts, feedbackId: string, key: string) {
  const { card } = await findCard(ports, feedbackId, key);
  if (card.kind !== "sentence") throw new AppError("card_not_found");
  await ports.feedbacks.addRewriteAttempt(ports.userId, {
    feedback_id: feedbackId,
    card_key: key,
    input_mode: "typed",
    revealed: true,
    total: card.issues.length,
  });
  return { upgraded: card.upgraded, issues: card.issues, keepPhrases: card.keepPhrases };
}

export async function checkVocabCard(ports: FeedbackPorts, feedbackId: string, key: string, sentence: string) {
  const { card } = await findCard(ports, feedbackId, key);
  if (card.kind !== "vocab") throw new AppError("card_not_found");
  const ai = await ports.ai.checkSentence(
    { word: card.alternatives[0] ?? card.phrase, sentence: sentence.trim().slice(0, 300) },
    ports.userId,
  );
  if (ai.status !== "done") return { status: ai.status === "timeout" ? ("failed" as const) : ai.status };
  return { status: "done" as const, ...ai.result };
}
