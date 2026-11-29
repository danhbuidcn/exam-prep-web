// S4 F6 (rewrite cards), F8 (feedback list, repeated mistakes).
import { listOf, type ListSpec } from "@exam-prep/shared";
import { quotaStatus } from "../ai/budget";
import { aiAvailable, askNow } from "../ai/jobs";
import { NotFoundError } from "../errors";
import { awardXpOnce } from "../progress/service";
import { sentenceCheck } from "../study/ai-handlers";
import type { UserContext } from "../user-context";
import { PROMPT_VERSION, rewriteCheck, type SpeakingResult, type WritingResult } from "./ai-handlers";
import { grammarTopicFor } from "./grammar-map";
import { check, readJobs, today, userLang } from "./jobs-state";
import { speakingTests, writingTests } from "./prompts-repo";
import { writingTestBand } from "./text";

type AnyResult = WritingResult | SpeakingResult;
type FeedbackRow = { id: string; skill: "writing" | "speaking"; created_at: string; result: AnyResult };

export type CardIssue = { id: string; quote: string; fix: string; why: string; type: string; criterion: string };
export type RewriteCard =
  | {
      kind: "sentence"; key: string; feedbackId: string; old: boolean; criterion: string; original: string; issues: CardIssue[];
      upgraded: string; keepPhrases: { phrase: string; meaning_vi: string }[]; start: boolean;
      last: { fixedCount: number; total: number; remaining: string[]; feedback: string; mode: "typed" | "spoken" } | null; revealed: boolean;
    }
  | { kind: "vocab"; key: string; feedbackId: string; old: false; phrase: string; count: number; alternatives: string[] };

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ");

function buildCards(fb: FeedbackRow, old: boolean): RewriteCard[] {
  const r = fb.result;
  const upgrades = r.sentence_upgrades as { original: string; upgraded: string; keep_phrases: { phrase: string; meaning_vi: string }[] }[];
  const cards: RewriteCard[] = [];
  upgrades.forEach((u, i) => {
    const issues = (r.issues as CardIssue[]).filter((x) => norm(u.original).includes(norm(x.quote)) && x.criterion !== "pronunciation" && x.criterion !== "task");
    if (!issues.length) return;
    cards.push({
      kind: "sentence", key: `s${i}`, feedbackId: fb.id, old, criterion: issues[0].criterion, original: u.original,
      issues: issues.map((x) => ({ id: x.id, quote: x.quote, fix: x.fix, why: x.why, type: x.type, criterion: x.criterion })),
      upgraded: u.upgraded, keepPhrases: u.keep_phrases ?? [], start: false, last: null, revealed: false,
    });
  });
  return cards;
}

type AttemptRow = { feedback_id: string; card_key: string; input_mode: "typed" | "spoken"; fixed_count: number; total: number; revealed: boolean; xp_awarded: boolean; created_at: string; text: string | null };

async function cardHistory(ctx: UserContext, feedbackIds: string[]): Promise<AttemptRow[]> {
  if (!feedbackIds.length) return [];
  return check<AttemptRow[]>(
    await ctx.db.from("rewrite_attempts").select("feedback_id, card_key, input_mode, fixed_count, total, revealed, xp_awarded, created_at, text").in("feedback_id", feedbackIds).order("created_at"),
  );
}

function applyHistory(cards: RewriteCard[], history: AttemptRow[], remaining: Map<string, { remaining: string[]; feedback: string }>) {
  for (const c of cards) {
    if (c.kind !== "sentence") continue;
    const rows = history.filter((h) => h.feedback_id === c.feedbackId && h.card_key === c.key);
    c.revealed = rows.some((h) => h.revealed);
    const last = [...rows].reverse().find((h) => !h.revealed);
    if (last) {
      const extra = remaining.get(`${c.feedbackId}:${c.key}`);
      c.last = { fixedCount: last.fixed_count, total: last.total, remaining: extra?.remaining ?? [], feedback: extra?.feedback ?? "", mode: last.input_mode };
    }
  }
}

const isDone = (c: RewriteCard) => c.kind === "sentence" && c.last !== null && c.last.fixedCount >= c.last.total;

async function readFeedback(ctx: UserContext, id: string): Promise<FeedbackRow> {
  const fb = check<FeedbackRow | null>(await ctx.db.from("feedback").select("id, skill, created_at, result").eq("id", id).maybeSingle());
  if (!fb) throw new NotFoundError("Feedback not found");
  return fb;
}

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

async function findCard(ctx: UserContext, feedbackId: string, key: string) {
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

// ---- F8 list ----

export type FeedbackListItem = {
  skill: "writing" | "speaking";
  id: string;
  title: string;
  scope: "full" | "task" | "parts" | "impromptu";
  tasks: number[];
  createdAt: string;
  band: number | null;
  status: "graded" | "grading" | "quota" | "waiting_whisper" | "failed" | "too_short" | "none";
};

/** L15: newest first, 10 per page; search the title; filter by skill. */
export const FEEDBACK_LIST: ListSpec<FeedbackListItem> = {
  mode: "page",
  size: 10,
  text: (item) => item.title,
  filters: { skill: (item) => item.skill },
};

export async function listFeedback(ctx: UserContext, raw: Record<string, string | undefined> = {}) {
  const take = 1000;
  const quotaBlocked = !aiAvailable() || (await quotaStatus(today(), ctx.userId)) !== "ok";
  const items: FeedbackListItem[] = [];

  {
    const tests = new Map((await writingTests()).map((t) => [t.id, t.name]));
    const rows = check<{ id: string; test_ref: string; scope: "full" | "task"; tasks: number[]; submitted_at: string; writing_submissions: { id: string; task: number; status: string; ai_job_id: string | null; feedback: { overall: number }[] }[] }[]>(
      await ctx.db.from("writing_attempts").select("id, test_ref, scope, tasks, submitted_at, writing_submissions(id, task, status, ai_job_id, feedback(overall))").eq("status", "submitted").order("submitted_at", { ascending: false }).limit(take) as never,
    );
    const jobs = await readJobs(rows.flatMap((r) => r.writing_submissions.map((s) => s.ai_job_id).filter((x): x is string => Boolean(x))));
    for (const r of rows) {
      const subs = r.writing_submissions;
      const bands = new Map(subs.filter((s) => s.feedback?.[0]).map((s) => [s.task, Number(s.feedback[0].overall)]));
      const band = r.scope === "full" ? (bands.has(1) && bands.has(2) ? writingTestBand(bands.get(1)!, bands.get(2)!) : null) : bands.get(r.tasks[0]) ?? null;
      const statuses = subs.map((s) => s.status);
      const failed = subs.some((s) => s.status === "failed" || (s.ai_job_id && jobs.get(s.ai_job_id)?.status === "failed"));
      const status: FeedbackListItem["status"] =
        band !== null || (statuses.includes("graded") && !statuses.includes("grading")) ? "graded"
        : failed ? "failed"
        : statuses.includes("grading") ? (quotaBlocked ? "quota" : "grading")
        : statuses.includes("too_short") ? "too_short" : "none";
      items.push({ skill: "writing", id: r.id, title: tests.get(r.test_ref) ?? "Writing", scope: r.scope, tasks: r.tasks, createdAt: r.submitted_at, band: band ?? (bands.size ? [...bands.values()][0] : null), status });
    }
  }

  {
    const rows = check<{ id: string; kind: string; topic: string | null; parts: number[]; submitted_at: string; ai_job_id: string | null; test_ref: string | null; feedback: { overall: number }[]; speaking_submissions: { status: string }[] }[]>(
      await ctx.db.from("speaking_attempts").select("id, kind, topic, parts, submitted_at, ai_job_id, test_ref, feedback(overall), speaking_submissions(status)").eq("status", "submitted").order("submitted_at", { ascending: false }).limit(take) as never,
    );
    const jobs = await readJobs(rows.map((r) => r.ai_job_id).filter((x): x is string => Boolean(x)));
    const names = new Map((await speakingTests()).map((t) => [t.id, t.name]));
    for (const r of rows) {
      const band = r.feedback?.[0] ? Number(r.feedback[0].overall) : null;
      const answers = r.speaking_submissions.map((s) => s.status);
      const job = r.ai_job_id ? jobs.get(r.ai_job_id) : undefined;
      const status: FeedbackListItem["status"] =
        band !== null ? "graded"
        : answers.includes("waiting_whisper") ? "waiting_whisper"
        : !answers.includes("transcribed") ? "none"
        : job?.status === "failed" ? "failed"
        : quotaBlocked ? "quota" : "grading";
      items.push({
        skill: "speaking", id: r.id, title: r.kind === "impromptu" ? r.topic ?? "Impromptu" : names.get(r.test_ref ?? "") ?? "Speaking",
        scope: r.kind === "impromptu" ? "impromptu" : r.parts.length === 3 ? "full" : "parts", tasks: r.parts, createdAt: r.submitted_at, band, status,
      });
    }
  }
  items.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || (a.id < b.id ? -1 : 1));
  return listOf(items, raw, FEEDBACK_LIST);
}

/** L15: most repeated first, 10 per page; search the mistake type; filter by skill. */
export const WS_MISTAKES_LIST: ListSpec<{ type: string; skill: "writing" | "speaking" }> = {
  mode: "page",
  size: 10,
  text: (item) => item.type,
  filters: { skill: (item) => item.skill },
};

/** Repeated mistakes, most frequent first. `types` and `fixes` cover all rows; `total` and `items` follow search, filter and page. */
export async function listWsMistakes(ctx: UserContext, raw: Record<string, string | undefined> = {}) {
  const rows = check<{ id: string; skill: "writing" | "speaking"; criterion: string; type: string; count: number; last_seen_at: string; last_quote: string | null; last_fix: string | null }[]>(
    await ctx.db.from("writing_speaking_mistakes").select("id, skill, criterion, type, count, last_seen_at, last_quote, last_fix").order("count", { ascending: false }).order("last_seen_at", { ascending: false }),
  );
  const list = listOf(rows.map((r) => ({ ...r, grammarTopic: grammarTopicFor(r.type) })), raw, WS_MISTAKES_LIST);
  return { ...list, types: rows.length, fixes: rows.reduce((a, r) => a + r.count, 0) };
}
