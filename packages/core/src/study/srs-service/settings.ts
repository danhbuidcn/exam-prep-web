import type { UserContext } from "../../user-context";
import { type SrsDirection } from "../srs";
import { check } from "../../db/check";

export type VocabMode = "recognition" | "production" | "mixed";
export type Exercise = "flip" | "choice" | "typing" | "sentence";
export const EXERCISES: Exercise[] = ["flip", "choice", "typing", "sentence"];

export interface SrsSettings {
  mode: VocabMode;
  batch: number;
  exercises: Exercise[];
}

export async function readSrsSettings(ctx: UserContext): Promise<SrsSettings> {
  const row = check<{ vocab_mode: VocabMode; vocab_batch: number; vocab_exercises: Exercise[] }>(
    await ctx.db.from("user_settings").select("vocab_mode, vocab_batch, vocab_exercises").eq("user_id", ctx.userId).single(),
  );
  return { mode: row.vocab_mode, batch: row.vocab_batch, exercises: row.vocab_exercises.filter((e) => EXERCISES.includes(e)) };
}

export async function updateSrsSettings(ctx: UserContext, s: SrsSettings): Promise<SrsSettings> {
  check(
    await ctx.db
      .from("user_settings")
      .update({ vocab_mode: s.mode, vocab_batch: s.batch, vocab_exercises: s.exercises })
      .eq("user_id", ctx.userId),
  );
  return s;
}

/** Exercise for one card direction. Recognition never uses typing or sentence. */
export function exerciseFor(direction: SrsDirection, enabled: Exercise[], opts: { random?: boolean; canSentence?: boolean } = {}): Exercise | null {
  const allowed = (direction === "recognition" ? ["choice", "flip"] : ["typing", "choice", "flip", ...(opts.canSentence ? ["sentence"] : [])]) as Exercise[];
  const usable = allowed.filter((e) => enabled.includes(e));
  if (!usable.length) return null;
  return opts.random ? usable[Math.floor(Math.random() * usable.length)] : usable[0];
}

export const directionsOf = (mode: VocabMode): SrsDirection[] => (mode === "mixed" ? ["recognition", "production"] : [mode]);
