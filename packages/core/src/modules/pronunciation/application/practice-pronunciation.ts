import { AppError } from "@exam-prep/shared";
import { gradeItem, gradeSay, type PronAnswer } from "../domain/grade";
import { itemsForRun } from "../domain/pronunciation-content";
import type { AttemptRow, PronCheck, PronKey, PronLearnerItem, PronSayCheck, StoredAnswer } from "../domain/pronunciation-types";
import { stepOrThrow, type PronunciationPorts } from "./pronunciation-ports";
import { learnerItem } from "./read-pronunciation-path";

export async function attemptOrThrow(ports: PronunciationPorts, id: string): Promise<AttemptRow> {
  const row = await ports.attempts.find(id);
  if (!row) throw new AppError("attempt_not_found");
  return row;
}

export async function startPronunciationAttempt(
  ports: PronunciationPorts,
  code: string,
): Promise<{ id: string; items: PronLearnerItem[]; keys: PronKey[] }> {
  const { content, step } = await stepOrThrow(ports, code);
  const mistakes = step.kind === "review" ? await ports.mistakes.open(ports.userId, step.unitNo - 1) : [];
  const refs = itemsForRun(content, step, mistakes);
  if (!refs.length) throw new AppError("step_has_no_items");
  await ports.attempts.deleteOpen(ports.userId, code);
  const { id } = await ports.attempts.create(ports.userId, step, refs);
  const rows = refs.map((ref) => content.items.get(ref)!);
  return {
    id,
    items: rows.map((row, index) => learnerItem(ports, row, index)),
    keys: rows.map((row) => ({ item: row.body, audioUrl: ports.content.audioUrl(row.audio_path) })),
  };
}

async function attemptItem(ports: PronunciationPorts, attemptId: string, index: number) {
  const [row, content] = await Promise.all([attemptOrThrow(ports, attemptId), ports.content.content()]);
  const ref = row.item_refs[index];
  const item = ref ? content.items.get(ref) : undefined;
  if (!item) throw new AppError("item_not_found");
  return { row, item };
}

async function saveFirst(ports: PronunciationPorts, row: AttemptRow, index: number, answer: StoredAnswer): Promise<boolean> {
  if (row.finished_at || row.answers[String(index)]) return false;
  await ports.attempts.saveAnswers(row.id, { ...row.answers, [String(index)]: answer });
  return true;
}

export async function answerPronunciationItem(
  ports: PronunciationPorts,
  attemptId: string,
  input: { index: number; value: PronAnswer },
): Promise<PronCheck> {
  const { row, item } = await attemptItem(ports, attemptId, input.index);
  const correct = gradeItem(item.body, input.value);
  const first = await saveFirst(ports, row, input.index, { value: input.value, correct, counted: true });
  return { correct, first, counted: true, item: item.body, audioUrl: ports.content.audioUrl(item.audio_path) };
}

export async function sayPronunciationItem(
  ports: PronunciationPorts,
  attemptId: string,
  input: { index: number; audio: Uint8Array; mimeType: string; durationMs: number },
): Promise<PronSayCheck> {
  const { row, item } = await attemptItem(ports, attemptId, input.index);
  if (item.type !== "say") throw new AppError("not_speaking_item");
  const spoken = await ports.speech.hear({ ...input, expectedWord: item.body.word ?? "" });
  const audioUrl = ports.content.audioUrl(item.audio_path);
  if (!spoken) {
    const first = await saveFirst(ports, row, input.index, { value: { heard: "" }, correct: false, counted: false });
    return { available: false, correct: false, first, counted: false, heard: null, score: null, item: item.body, audioUrl };
  }
  const correct = gradeSay(item.body, spoken.heard);
  const first = await saveFirst(ports, row, input.index, { value: { heard: spoken.heard }, correct, counted: true });
  return { available: true, correct, first, counted: true, heard: spoken.heard, score: spoken.score, item: item.body, audioUrl };
}
