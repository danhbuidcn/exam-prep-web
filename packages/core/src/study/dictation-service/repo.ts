import { contentDb } from "../../content/client";
import { NotFoundError } from "../../errors";
import type { UserContext } from "../../user-context";
import { dictationWords } from "../answers";
import { check } from "../../db/check";

export type DictationMode = "full" | "blanks";

export type Sentence = { text: string; blanks: number[]; variants: Record<string, string[]>; vi: string; audio_path?: string | null };
export type Item = { id: string; version: number; title: string; title_vi: string | null; cefr: string | null; topic: string | null; audio_url: string | null; sentences: Sentence[]; sort_order: number };
export type SentenceResult = { answers: string[]; marks: boolean[]; correct: number; total: number; hints: number; xp: number };
export type AttemptRow = { id: string; item_ref: string; mode: DictationMode; current_index: number; results: (SentenceResult | null)[]; hints: (number | null)[]; accuracy: number | null; finished_at: string | null; created_at: string };

export const ITEM_COLUMNS = "id, version, title, title_vi, cefr, topic, audio_url, sentences, sort_order";

export async function items(): Promise<Item[]> {
  return check<Item[]>(await contentDb().from("dictation_items").select(ITEM_COLUMNS).eq("program", "ielts").is("archived_at", null).order("sort_order"));
}

export async function item(id: string): Promise<Item> {
  const rows = check<Item[]>(await contentDb().from("dictation_items").select(ITEM_COLUMNS).eq("id", id).is("archived_at", null).order("version", { ascending: false }).limit(1));
  if (!rows[0]) throw new NotFoundError("Dictation not found");
  return rows[0];
}

/** About 3 seconds per sentence word count / 2.5 words a second, plus pauses. */
export const seconds = (it: Item) => Math.round(it.sentences.reduce((s, x) => s + dictationWords(x.text).length / 2.5 + 2, 0));

export const ATTEMPT_COLUMNS = "id, item_ref, mode, current_index, results, hints, accuracy, finished_at, created_at";

/** Hints at or above this mean the sentence was shown as text ("show sentence" when audio fails): no XP. */
export const DICTATION_REVEAL_HINTS = 100;

/** Public URL of a sentence's audio in the Content project's `audio` bucket. */
export function audioUrl(audioPath: string | null | undefined): string | null {
  return audioPath ? contentDb().storage.from("audio").getPublicUrl(audioPath).data.publicUrl : null;
}

/** Word indexes the learner types: every word (full) or the blanks. */
export function boxPositions(sentence: Sentence, mode: DictationMode): number[] {
  return mode === "full" ? dictationWords(sentence.text).map((_, i) => i) : [...sentence.blanks].sort((a, b) => a - b);
}

export async function attemptRow(ctx: UserContext, attemptId: string): Promise<AttemptRow> {
  const row = check<AttemptRow | null>(await ctx.db.from("dictation_attempts").select(ATTEMPT_COLUMNS).eq("id", attemptId).maybeSingle() as never);
  if (!row) throw new NotFoundError("Attempt not found");
  return row;
}

/**
 * Records that the learner now sees this sentence's text. Returns false when they already saw it today
 * in another run (that run's check or reveal), so this run's first score pays no XP.
 */
export async function firstSeenHere(ctx: UserContext, row: AttemptRow, index: number): Promise<boolean> {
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
export const utcDay = () => new Date().toISOString().slice(0, 10);

/**
 * Hints that count for a sentence's XP: this run's count, or more if the learner took hints on the
 * same sentence today in a run they then dropped (restarting deletes the unfinished run).
 */
export async function hintsForXp(ctx: UserContext, row: AttemptRow, index: number): Promise<number> {
  const day = check<{ hints: number } | null>(
    await ctx.db.from("dictation_hint_days").select("hints").eq("user_id", ctx.userId).eq("item_ref", row.item_ref).eq("sentence_index", index).eq("used_on", utcDay()).maybeSingle() as never,
  );
  return Math.max(row.hints?.[index] ?? 0, day?.hints ?? 0);
}
