// S3 F7: dictation lessons. Grading happens on the server; only the first check of a sentence scores.
// C1: the browser never gets a sentence's text before it is checked or revealed. It plays the sentence's
// audio file, draws boxes from word lengths, and asks the server for hints, which the server counts.
import { listOf, type ListSpec } from "@exam-prep/shared";
import { contentDb } from "../content/client";
import { NotFoundError } from "../errors";
import { awardXpOnce } from "../progress/service";
import type { UserContext } from "../user-context";
import { dictationPieces, dictationWords, dictationXp, gradeDictation } from "./answers";

export type DictationMode = "full" | "blanks";

type Sentence = { text: string; blanks: number[]; variants: Record<string, string[]>; vi: string; audio_path?: string | null };
type Item = { id: string; version: number; title: string; title_vi: string | null; cefr: string | null; topic: string | null; audio_url: string | null; sentences: Sentence[]; sort_order: number };
type SentenceResult = { answers: string[]; marks: boolean[]; correct: number; total: number; hints: number; xp: number };
type AttemptRow = { id: string; item_ref: string; mode: DictationMode; current_index: number; results: (SentenceResult | null)[]; hints: (number | null)[]; accuracy: number | null; finished_at: string | null; created_at: string };

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

const ITEM_COLUMNS = "id, version, title, title_vi, cefr, topic, audio_url, sentences, sort_order";

async function items(): Promise<Item[]> {
  return check<Item[]>(await contentDb().from("dictation_items").select(ITEM_COLUMNS).eq("program", "ielts").is("archived_at", null).order("sort_order"));
}

async function item(id: string): Promise<Item> {
  const rows = check<Item[]>(await contentDb().from("dictation_items").select(ITEM_COLUMNS).eq("id", id).is("archived_at", null).order("version", { ascending: false }).limit(1));
  if (!rows[0]) throw new NotFoundError("Dictation not found");
  return rows[0];
}

/** About 3 seconds per sentence word count / 2.5 words a second, plus pauses. */
const seconds = (it: Item) => Math.round(it.sentences.reduce((s, x) => s + dictationWords(x.text).length / 2.5 + 2, 0));

const ATTEMPT_COLUMNS = "id, item_ref, mode, current_index, results, hints, accuracy, finished_at, created_at";

/** Hints at or above this mean the sentence was shown as text ("show sentence" when audio fails): no XP. */
export const DICTATION_REVEAL_HINTS = 100;

/** Public URL of a sentence's audio in the Content project's `audio` bucket. */
function audioUrl(audioPath: string | null | undefined): string | null {
  return audioPath ? contentDb().storage.from("audio").getPublicUrl(audioPath).data.publicUrl : null;
}

/** Word indexes the learner types: every word (full) or the blanks. */
function boxPositions(sentence: Sentence, mode: DictationMode): number[] {
  return mode === "full" ? dictationWords(sentence.text).map((_, i) => i) : [...sentence.blanks].sort((a, b) => a - b);
}

async function attemptRow(ctx: UserContext, attemptId: string): Promise<AttemptRow> {
  const row = check<AttemptRow | null>(await ctx.db.from("dictation_attempts").select(ATTEMPT_COLUMNS).eq("id", attemptId).maybeSingle() as never);
  if (!row) throw new NotFoundError("Attempt not found");
  return row;
}

/**
 * Records that the learner now sees this sentence's text. Returns false when they already saw it today
 * in another run (that run's check or reveal), so this run's first score pays no XP.
 */
async function firstSeenHere(ctx: UserContext, row: AttemptRow, index: number): Promise<boolean> {
  const seenOn = utcDay();
  check(
    await ctx.db
      .from("dictation_seen")
      .upsert({ user_id: ctx.userId, item_ref: row.item_ref, sentence_index: index, seen_on: seenOn, attempt_id: row.id }, { onConflict: "user_id,item_ref,sentence_index,seen_on", ignoreDuplicates: true }),
  );
  const seen = check<{ attempt_id: string } | null>(
    await ctx.db.from("dictation_seen").select("attempt_id").eq("user_id", ctx.userId).eq("item_ref", row.item_ref).eq("sentence_index", index).eq("seen_on", seenOn).maybeSingle() as never,
  );
  return seen?.attempt_id === row.id;
}

/** Today's date in UTC (YYYY-MM-DD), the day used by `dictation_seen` and `dictation_hint_days`. */
const utcDay = () => new Date().toISOString().slice(0, 10);

/**
 * Hints that count for a sentence's XP: this run's count, or more if the learner took hints on the
 * same sentence today in a run they then dropped (restarting deletes the unfinished run).
 */
async function hintsForXp(ctx: UserContext, row: AttemptRow, index: number): Promise<number> {
  const day = check<{ hints: number } | null>(
    await ctx.db.from("dictation_hint_days").select("hints").eq("user_id", ctx.userId).eq("item_ref", row.item_ref).eq("sentence_index", index).eq("used_on", utcDay()).maybeSingle() as never,
  );
  return Math.max(row.hints?.[index] ?? 0, day?.hints ?? 0);
}

export async function listDictation(ctx: UserContext) {
  const [all, attempts] = await Promise.all([
    items(),
    ctx.db.from("dictation_attempts").select(ATTEMPT_COLUMNS).order("created_at", { ascending: false }).then((r) => check<AttemptRow[]>(r as never)),
  ]);
  return all.map((it) => {
    const mine = attempts.filter((a) => a.item_ref === it.id);
    const open = mine.find((a) => !a.finished_at);
    const lastDone = mine.find((a) => a.finished_at);
    return {
      id: it.id, title: it.title, titleVi: it.title_vi, cefr: it.cefr, topic: it.topic, sentences: it.sentences.length, seconds: seconds(it),
      open: open ? { mode: open.mode, done: open.results.filter(Boolean).length } : null,
      lastAccuracy: lastDone?.accuracy ?? null,
    };
  });
}

export const DICTATION_LIST: ListSpec<Awaited<ReturnType<typeof listDictation>>[number]> = {
  mode: "page",
  size: 12,
  text: (it) => `${it.title} ${it.titleVi ?? ""} ${it.topic ?? ""}`,
  filters: { level: (it) => it.cefr, topic: (it) => it.topic },
};

/** Lessons of one page (L9): by level, then title. */
export async function listDictationPage(ctx: UserContext, raw: Record<string, string | undefined>) {
  const rows = (await listDictation(ctx)).sort((a, b) => (a.cefr ?? "").localeCompare(b.cefr ?? "") || a.title.localeCompare(b.title, "en", { numeric: true }) || (a.id < b.id ? -1 : 1));
  return listOf(rows, raw, DICTATION_LIST);
}

/**
 * The lesson for one mode. Per sentence only the audio URL and the pieces to draw are sent: boxes carry
 * their length, never their word; texts and translations come with the check (C1).
 */
export async function getDictation(ctx: UserContext, id: string, mode: DictationMode) {
  const it = await item(id);
  const open = check<AttemptRow[]>(
    await ctx.db.from("dictation_attempts").select(ATTEMPT_COLUMNS).eq("item_ref", id).eq("mode", mode).is("finished_at", null).order("created_at", { ascending: false }).limit(1) as never,
  )[0];
  const all = await items();
  const next = all[all.findIndex((x) => x.id === id) + 1];
  return {
    id: it.id, title: it.title, titleVi: it.title_vi, cefr: it.cefr, topic: it.topic, audioUrl: it.audio_url,
    sentences: it.sentences.map((s) => {
      const boxes = new Set(boxPositions(s, mode));
      return { audioUrl: audioUrl(s.audio_path), boxes: boxes.size, pieces: dictationPieces(s.text, (i) => boxes.has(i)) };
    }),
    attempt: open ? { id: open.id, index: open.current_index, results: open.results } : null,
    nextId: next?.id ?? null,
  };
}

/** Starts a new run of a lesson (old unfinished run of the same mode is closed). */
export async function startDictation(ctx: UserContext, id: string, mode: DictationMode) {
  const it = await item(id);
  check(await ctx.db.from("dictation_attempts").delete().eq("item_ref", id).eq("mode", mode).is("finished_at", null));
  const row = check<{ id: string }>(
    await ctx.db.from("dictation_attempts").insert({ user_id: ctx.userId, item_ref: id, content_version: it.version, mode, results: [] }).select("id").single(),
  );
  return { id: row.id };
}

/**
 * Checks one sentence. Full mode compares every word; blanks mode only the blank words.
 * The first check sets the sentence's score and XP; re-checks only return the marks.
 */
export async function checkDictationSentence(
  ctx: UserContext,
  attemptId: string,
  input: { index: number; answers: string[] },
) {
  const row = await attemptRow(ctx, attemptId);
  const it = await item(row.item_ref);
  const sentence = it.sentences[input.index];
  if (!sentence) throw new NotFoundError("Sentence not found");
  const words = dictationWords(sentence.text);
  const expected = boxPositions(sentence, row.mode).map((i) => words[i]);
  const marks = gradeDictation(input.answers, expected, sentence.variants ?? {});
  const correct = marks.filter(Boolean).length;
  const results = [...row.results];
  let xp = 0;
  if (!results[input.index]) {
    // Hints are the server's count (hint / reveal calls), never the browser's.
    const hints = row.hints?.[input.index] ?? 0;
    const fresh = await firstSeenHere(ctx, row, input.index);
    xp = fresh ? dictationXp(correct, expected.length, await hintsForXp(ctx, row, input.index)) : 0;
    if (xp > 0 && !(await awardXpOnce(ctx, "dictation_sentence", `${attemptId}:${input.index}`, xp))) xp = 0;
    results[input.index] = { answers: input.answers, marks, correct, total: expected.length, hints: hints % DICTATION_REVEAL_HINTS, xp };
  }
  const done = it.sentences.every((_, i) => results[i]);
  const scored = results.filter(Boolean) as SentenceResult[];
  const accuracy = done ? Math.round((1000 * scored.reduce((s, r) => s + r.correct, 0)) / Math.max(1, scored.reduce((s, r) => s + r.total, 0))) / 10 : null;
  check(
    await ctx.db
      .from("dictation_attempts")
      .update({ results, current_index: Math.max(row.current_index, input.index + 1), ...(done ? { accuracy, finished_at: new Date().toISOString() } : {}) })
      .eq("id", attemptId),
  );
  return { marks, expected, correct, total: expected.length, xp, firstScore: results[input.index], done, accuracy, text: sentence.text, vi: sentence.vi };
}

/** Before a sentence is scored: counts one hint and returns the first letter of box `box`. */
export async function dictationHint(ctx: UserContext, attemptId: string, input: { index: number; box: number }) {
  const row = await attemptRow(ctx, attemptId);
  const sentence = (await item(row.item_ref)).sentences[input.index];
  const position = sentence ? boxPositions(sentence, row.mode)[input.box] : undefined;
  if (!sentence || position === undefined) throw new NotFoundError("Sentence not found");
  const scored = Boolean(row.results[input.index]);
  if (!scored) check(await ctx.db.rpc("dictation_add_hint", { p_attempt: attemptId, p_index: input.index, p_amount: 1 }));
  return { letter: dictationWords(sentence.text)[position].charAt(0) };
}

/** "Show sentence" when the audio cannot play: returns the text; the sentence then scores no XP. */
export async function revealDictationSentence(ctx: UserContext, attemptId: string, index: number) {
  const row = await attemptRow(ctx, attemptId);
  const sentence = (await item(row.item_ref)).sentences[index];
  if (!sentence) throw new NotFoundError("Sentence not found");
  if (!row.results[index] && (row.hints?.[index] ?? 0) < DICTATION_REVEAL_HINTS) {
    check(await ctx.db.rpc("dictation_add_hint", { p_attempt: attemptId, p_index: index, p_amount: DICTATION_REVEAL_HINTS }));
    await firstSeenHere(ctx, row, index);
  }
  return { text: sentence.text };
}

/** Saves where the learner is when leaving. */
export async function saveDictationPosition(ctx: UserContext, attemptId: string, index: number) {
  check(await ctx.db.from("dictation_attempts").update({ current_index: index }).eq("id", attemptId));
}

export async function dictationSummary(ctx: UserContext, attemptId: string) {
  const row = await attemptRow(ctx, attemptId);
  const it = await item(row.item_ref);
  const scored = row.results.filter(Boolean) as SentenceResult[];
  const wrongWords: string[] = [];
  row.results.forEach((r, i) => {
    if (!r) return;
    const words = dictationWords(it.sentences[i].text);
    const positions = boxPositions(it.sentences[i], row.mode);
    r.marks.forEach((ok, k) => {
      const w = words[positions[k]];
      if (!ok && w && !wrongWords.includes(w.toLowerCase())) wrongWords.push(w.toLowerCase());
    });
  });
  return {
    accuracy: row.accuracy,
    hints: scored.reduce((s, r) => s + r.hints, 0),
    xp: scored.reduce((s, r) => s + r.xp, 0),
    wrongWords,
    title: it.title,
    titleVi: it.title_vi,
  };
}
