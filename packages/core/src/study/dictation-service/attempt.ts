import { NotFoundError } from "../../errors";
import { awardXpOnce } from "../../progress/service";
import type { UserContext } from "../../user-context";
import { dictationWords, dictationXp, gradeDictation } from "../answers";
import { check } from "../../db/check";
import { DICTATION_REVEAL_HINTS, DictationMode, Sentence, SentenceResult, attemptRow, boxPositions, firstSeenHere, hintsForXp, item } from "./repo";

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
