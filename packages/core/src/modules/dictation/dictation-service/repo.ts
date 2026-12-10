import { AppError } from "@exam-prep/shared";
import { contentDb } from "../../../platform/database/content-client";
import type { UserContext } from "../../../platform/user-context";
import { dictationWords } from "../../study";
import { check } from "../../../platform/database/check-result";

export type DictationMode = "full" | "blanks";

export type Sentence = { text: string; blanks: number[]; variants: Record<string, string[]>; vi: string; audio_path?: string | null };
export type Item = {
  id: string;
  version: number;
  title: string;
  title_vi: string | null;
  cefr: string | null;
  topic: string | null;
  audio_url: string | null;
  sentences: Sentence[];
  sort_order: number;
};
export type SentenceResult = { answers: string[]; marks: boolean[]; correct: number; total: number; hints: number; xp: number };
export type AttemptRow = {
  id: string;
  item_ref: string;
  mode: DictationMode;
  current_index: number;
  results: (SentenceResult | null)[];
  hints: (number | null)[];
  accuracy: number | null;
  finished_at: string | null;
  created_at: string;
};

export const ITEM_COLUMNS = "id, version, title, title_vi, cefr, topic, audio_url, sentences, sort_order";

export async function items(): Promise<Item[]> {
  return check<Item[]>(
    await contentDb().from("dictation_items").select(ITEM_COLUMNS).eq("program", "ielts").is("archived_at", null).order("sort_order"),
  );
}

export async function item(id: string): Promise<Item> {
  const rows = check<Item[]>(
    await contentDb()
      .from("dictation_items")
      .select(ITEM_COLUMNS)
      .eq("id", id)
      .is("archived_at", null)
      .order("version", { ascending: false })
      .limit(1),
  );
  if (!rows[0]) throw new AppError("dictation_not_found");
  return rows[0];
}

export const seconds = (it: Item) => Math.round(it.sentences.reduce((s, x) => s + dictationWords(x.text).length / 2.5 + 2, 0));

export const ATTEMPT_COLUMNS = "id, item_ref, mode, current_index, results, hints, accuracy, finished_at, created_at";

export const DICTATION_REVEAL_HINTS = 100;

export function audioUrl(audioPath: string | null | undefined): string | null {
  return audioPath ? contentDb().storage.from("audio").getPublicUrl(audioPath).data.publicUrl : null;
}

export function boxPositions(sentence: Sentence, mode: DictationMode): number[] {
  return mode === "full" ? dictationWords(sentence.text).map((_, i) => i) : [...sentence.blanks].sort((a, b) => a - b);
}

export async function attemptRow(ctx: UserContext, attemptId: string): Promise<AttemptRow> {
  const row = check<AttemptRow | null>(
    (await ctx.db.from("dictation_attempts").select(ATTEMPT_COLUMNS).eq("id", attemptId).maybeSingle()) as never,
  );
  if (!row) throw new AppError("attempt_not_found");
  return row;
}

export async function firstSeenHere(ctx: UserContext, row: AttemptRow, index: number): Promise<boolean> {
  const seenOn = utcDay();
  check(
    await ctx.db
      .from("dictation_seen")
      .upsert(
        { user_id: ctx.userId, item_ref: row.item_ref, sentence_index: index, seen_on: seenOn, attempt_id: row.id },
        { onConflict: "user_id,item_ref,sentence_index,seen_on", ignoreDuplicates: true },
      ),
  );
  const seen = check<{ attempt_id: string } | null>(
    (await ctx.db
      .from("dictation_seen")
      .select("attempt_id")
      .eq("user_id", ctx.userId)
      .eq("item_ref", row.item_ref)
      .eq("sentence_index", index)
      .eq("seen_on", seenOn)
      .maybeSingle()) as never,
  );
  return seen?.attempt_id === row.id;
}

export const utcDay = () => new Date().toISOString().slice(0, 10);

export async function hintsForXp(ctx: UserContext, row: AttemptRow, index: number): Promise<number> {
  const day = check<{ hints: number } | null>(
    (await ctx.db
      .from("dictation_hint_days")
      .select("hints")
      .eq("user_id", ctx.userId)
      .eq("item_ref", row.item_ref)
      .eq("sentence_index", index)
      .eq("used_on", utcDay())
      .maybeSingle()) as never,
  );
  return Math.max(row.hints?.[index] ?? 0, day?.hints ?? 0);
}
