import { AppError } from "@exam-prep/shared";
import { getTranscriber } from "../../writing-speaking";
import type { UserContext } from "../../../platform/user-context";
import { gradeItem, gradeSay, plainWord, type PronAnswer } from "../grade";
import { check } from "../../../platform/database/check-result";
import { audioUrl, content } from "./content";
import { learnerItem, runItems, stepOrThrow } from "./path";
import { AttemptRow, PronCheck, PronLearnerItem, PronSayCheck, StoredAnswer } from "./types";

export async function startPronunciationAttempt(ctx: UserContext, code: string): Promise<{ id: string; items: PronLearnerItem[] }> {
  const { c, step } = await stepOrThrow(code);
  const refs = await runItems(ctx, c, step);
  if (!refs.length) throw new AppError("step_has_no_items");
  check(await ctx.db.from("pronunciation_attempts").delete().eq("user_id", ctx.userId).eq("step_code", code).is("finished_at", null));
  const row = check<{ id: string }>(
    await ctx.db
      .from("pronunciation_attempts")
      .insert({ user_id: ctx.userId, step_ref: step.id, step_code: code, content_version: step.version, item_refs: refs })
      .select("id")
      .single(),
  );
  return { id: row.id, items: refs.map((ref, i) => learnerItem(c.items.get(ref)!, i)) };
}

export async function attemptRow(ctx: UserContext, id: string): Promise<AttemptRow> {
  const row = check<AttemptRow | null>(
    await ctx.db
      .from("pronunciation_attempts")
      .select("id, step_ref, step_code, item_refs, answers, percent, passed, finished_at")
      .eq("id", id)
      .maybeSingle(),
  );
  if (!row) throw new AppError("attempt_not_found");
  return row;
}

export async function attemptItem(ctx: UserContext, attemptId: string, index: number) {
  const [row, c] = await Promise.all([attemptRow(ctx, attemptId), content()]);
  const ref = row.item_refs[index];
  const item = ref ? c.items.get(ref) : undefined;
  if (!item) throw new AppError("item_not_found");
  return { row, item };
}

export async function saveFirst(ctx: UserContext, row: AttemptRow, index: number, answer: StoredAnswer): Promise<boolean> {
  if (row.finished_at || row.answers[String(index)]) return false;
  const answers = { ...row.answers, [String(index)]: answer };
  check(await ctx.db.from("pronunciation_attempts").update({ answers }).eq("id", row.id));
  return true;
}

export async function answerPronunciationItem(
  ctx: UserContext,
  attemptId: string,
  input: { index: number; value: PronAnswer },
): Promise<PronCheck> {
  const { row, item } = await attemptItem(ctx, attemptId, input.index);
  const correct = gradeItem(item.body, input.value);
  const first = await saveFirst(ctx, row, input.index, { value: input.value, correct, counted: true });
  return { correct, first, counted: true, item: item.body, audioUrl: audioUrl(item.audio_path) };
}

export async function sayPronunciationItem(
  ctx: UserContext,
  attemptId: string,
  input: { index: number; audio: Uint8Array; mimeType: string; durationMs: number },
): Promise<PronSayCheck> {
  const { row, item } = await attemptItem(ctx, attemptId, input.index);
  if (item.type !== "say") throw new AppError("not_speaking_item");
  const transcriber = getTranscriber();
  let heard: string | null = null;
  let score: number | null = null;
  if (transcriber?.name === "fixture") heard = plainWord(item.body.word ?? "");
  else if (transcriber && input.audio.length) {
    try {
      const result = await transcriber.transcribe(input.audio, {
        mimeType: input.mimeType,
        durationMs: input.durationMs,
        part: 0,
        index: input.index,
      });
      heard = result.text;
      const probabilities = result.words.map((w) => w.p).filter((p): p is number => typeof p === "number");
      if (probabilities.length) score = Math.round((100 * probabilities.reduce((a, b) => a + b, 0)) / probabilities.length);
    } catch {
      heard = null;
    }
  }
  const audio = audioUrl(item.audio_path);
  if (heard === null) {
    const first = await saveFirst(ctx, row, input.index, { value: { heard: "" }, correct: false, counted: false });
    return { available: false, correct: false, first, counted: false, heard: null, score: null, item: item.body, audioUrl: audio };
  }
  const correct = gradeSay(item.body, heard);
  const first = await saveFirst(ctx, row, input.index, { value: { heard }, correct, counted: true });
  return { available: true, correct, first, counted: true, heard, score, item: item.body, audioUrl: audio };
}
