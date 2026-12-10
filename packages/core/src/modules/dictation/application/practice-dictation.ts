import { AppError } from "@exam-prep/shared";
import { dictationWords, dictationXp, gradeDictation } from "../../study";
import { DICTATION_REVEAL_HINTS, accuracyOf, boxPositions, wrongWords, type DictationMode, type SentenceResult } from "../domain/dictation";
import type { DictationAttempts, DictationContent, XpAwarder } from "../domain/dictation-repository";

export type DictationPorts = { content: DictationContent; attempts: DictationAttempts; xp: XpAwarder; userId: string };

export async function startDictation({ content, attempts, userId }: DictationPorts, id: string, mode: DictationMode) {
  const item = await content.item(id);
  await attempts.deleteOpen(id, mode);
  return attempts.start(userId, item, mode);
}

export async function checkDictationSentence(ports: DictationPorts, attemptId: string, input: { index: number; answers: string[] }) {
  const { content, attempts, xp: xpAwarder, userId } = ports;
  const attempt = await attempts.find(attemptId);
  const item = await content.item(attempt.item_ref);
  const sentence = item.sentences[input.index];
  if (!sentence) throw new AppError("sentence_not_found");
  const words = dictationWords(sentence.text);
  const expected = boxPositions(sentence, attempt.mode).map((position) => words[position]);
  const marks = gradeDictation(input.answers, expected, sentence.variants ?? {});
  const correct = marks.filter(Boolean).length;
  const results = [...attempt.results];
  let xp = 0;
  if (!results[input.index]) {
    const hints = attempt.hints?.[input.index] ?? 0;
    const isFirstToday = await attempts.markSeenToday(userId, attempt, input.index);
    if (isFirstToday) {
      const hintsUsed = Math.max(hints, await attempts.hintsUsedToday(userId, attempt.item_ref, input.index));
      xp = dictationXp(correct, expected.length, hintsUsed);
    }
    if (xp > 0 && !(await xpAwarder.awardSentenceOnce(`${attemptId}:${input.index}`, xp))) xp = 0;
    results[input.index] = { answers: input.answers, marks, correct, total: expected.length, hints: hints % DICTATION_REVEAL_HINTS, xp };
  }
  const done = item.sentences.every((_, index) => results[index]);
  const accuracy = done ? accuracyOf(results) : null;
  await attempts.saveProgress(attemptId, {
    results,
    current_index: Math.max(attempt.current_index, input.index + 1),
    ...(done ? { accuracy, finished_at: new Date().toISOString() } : {}),
  });
  return {
    marks,
    expected,
    correct,
    total: expected.length,
    xp,
    firstScore: results[input.index],
    done,
    accuracy,
    text: sentence.text,
    vi: sentence.vi,
  };
}

export async function dictationHint({ content, attempts }: DictationPorts, attemptId: string, input: { index: number; box: number }) {
  const attempt = await attempts.find(attemptId);
  const sentence = (await content.item(attempt.item_ref)).sentences[input.index];
  const position = sentence ? boxPositions(sentence, attempt.mode)[input.box] : undefined;
  if (!sentence || position === undefined) throw new AppError("sentence_not_found");
  if (!attempt.results[input.index]) await attempts.addHints(attemptId, input.index, 1);
  return { letter: dictationWords(sentence.text)[position].charAt(0) };
}

export async function revealDictationSentence({ content, attempts, userId }: DictationPorts, attemptId: string, index: number) {
  const attempt = await attempts.find(attemptId);
  const sentence = (await content.item(attempt.item_ref)).sentences[index];
  if (!sentence) throw new AppError("sentence_not_found");
  if (!attempt.results[index] && (attempt.hints?.[index] ?? 0) < DICTATION_REVEAL_HINTS) {
    await attempts.addHints(attemptId, index, DICTATION_REVEAL_HINTS);
    await attempts.markSeenToday(userId, attempt, index);
  }
  return { text: sentence.text };
}

export const saveDictationPosition = ({ attempts }: DictationPorts, attemptId: string, index: number) =>
  attempts.savePosition(attemptId, index);

export async function dictationSummary({ content, attempts }: DictationPorts, attemptId: string) {
  const attempt = await attempts.find(attemptId);
  const item = await content.item(attempt.item_ref);
  const scored = attempt.results.filter(Boolean) as SentenceResult[];
  return {
    accuracy: attempt.accuracy,
    hints: scored.reduce((sum, result) => sum + result.hints, 0),
    xp: scored.reduce((sum, result) => sum + result.xp, 0),
    wrongWords: wrongWords(item, attempt),
    title: item.title,
    titleVi: item.title_vi,
  };
}
