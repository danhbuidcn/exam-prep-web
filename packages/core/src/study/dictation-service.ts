// S3 F7: dictation lessons. Grading happens on the server; only the first check of a sentence scores.
import { contentDb } from "../content/client";
import { NotFoundError } from "../errors";
import { awardXpOnce } from "../progress/service";
import type { UserContext } from "../user-context";
import { dictationWords, dictationXp, gradeDictation } from "./answers";

export type DictationMode = "full" | "blanks";

type Sentence = { text: string; blanks: number[]; variants: Record<string, string[]>; vi: string };
type Item = { id: string; version: number; title: string; title_vi: string | null; cefr: string | null; topic: string | null; audio_url: string | null; sentences: Sentence[]; sort_order: number };
type SentenceResult = { answers: string[]; marks: boolean[]; correct: number; total: number; hints: number; xp: number };
type AttemptRow = { id: string; item_ref: string; mode: DictationMode; current_index: number; results: (SentenceResult | null)[]; accuracy: number | null; finished_at: string | null; created_at: string };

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

const ATTEMPT_COLUMNS = "id, item_ref, mode, current_index, results, accuracy, finished_at, created_at";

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

/** The lesson with its words per sentence (texts are shown after checking, so they are sent; the screen hides them). */
export async function getDictation(ctx: UserContext, id: string, mode: DictationMode) {
  const it = await item(id);
  const open = check<AttemptRow[]>(
    await ctx.db.from("dictation_attempts").select(ATTEMPT_COLUMNS).eq("item_ref", id).eq("mode", mode).is("finished_at", null).order("created_at", { ascending: false }).limit(1) as never,
  )[0];
  const all = await items();
  const next = all[all.findIndex((x) => x.id === id) + 1];
  return {
    id: it.id, title: it.title, titleVi: it.title_vi, cefr: it.cefr, topic: it.topic, audioUrl: it.audio_url,
    sentences: it.sentences.map((s) => ({ text: s.text, words: dictationWords(s.text), blanks: s.blanks, vi: s.vi })),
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
  input: { index: number; answers: string[]; hints: number },
) {
  const row = check<AttemptRow | null>(await ctx.db.from("dictation_attempts").select(ATTEMPT_COLUMNS).eq("id", attemptId).maybeSingle() as never);
  if (!row) throw new NotFoundError("Attempt not found");
  const it = await item(row.item_ref);
  const sentence = it.sentences[input.index];
  if (!sentence) throw new NotFoundError("Sentence not found");
  const words = dictationWords(sentence.text);
  const positions = row.mode === "full" ? words.map((_, i) => i) : sentence.blanks;
  const expected = positions.map((i) => words[i]);
  const marks = gradeDictation(input.answers, expected, sentence.variants ?? {});
  const correct = marks.filter(Boolean).length;
  const results = [...row.results];
  let xp = 0;
  if (!results[input.index]) {
    xp = dictationXp(correct, expected.length, input.hints);
    if (xp > 0 && !(await awardXpOnce(ctx, "dictation_sentence", `${attemptId}:${input.index}`, xp))) xp = 0;
    results[input.index] = { answers: input.answers, marks, correct, total: expected.length, hints: input.hints, xp };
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
  return { marks, expected, correct, total: expected.length, xp, firstScore: results[input.index], done, accuracy };
}

/** Saves where the learner is when leaving. */
export async function saveDictationPosition(ctx: UserContext, attemptId: string, index: number) {
  check(await ctx.db.from("dictation_attempts").update({ current_index: index }).eq("id", attemptId));
}

export async function dictationSummary(ctx: UserContext, attemptId: string) {
  const row = check<AttemptRow | null>(await ctx.db.from("dictation_attempts").select(ATTEMPT_COLUMNS).eq("id", attemptId).maybeSingle() as never);
  if (!row) throw new NotFoundError("Attempt not found");
  const it = await item(row.item_ref);
  const scored = row.results.filter(Boolean) as SentenceResult[];
  const wrongWords: string[] = [];
  row.results.forEach((r, i) => {
    if (!r) return;
    const words = dictationWords(it.sentences[i].text);
    const positions = row.mode === "full" ? words.map((_, k) => k) : it.sentences[i].blanks;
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
