import { AppError } from "@exam-prep/shared";
import { itemLabel } from "../domain/grade";
import { nextStepOf } from "../domain/path";
import { refOf } from "../domain/pronunciation-content";
import { mistakeChanges, progressAfterAttempt, scoreAttempt, unitDoneOf } from "../domain/pronunciation-result";
import type { PronResult } from "../domain/pronunciation-types";
import { attemptOrThrow } from "./practice-pronunciation";
import type { PronunciationPorts } from "./pronunciation-ports";

export async function finishPronunciationAttempt(ports: PronunciationPorts, attemptId: string): Promise<PronResult> {
  const [row, content] = await Promise.all([attemptOrThrow(ports, attemptId), ports.content.content()]);
  const step = content.byCode.get(row.step_code);
  if (!step) throw new AppError("pronunciation_step_not_found");
  const score = scoreAttempt(row);
  const before = await ports.progress.list(ports.userId);
  const wasPassed = before.some((progress) => progress.step_code === step.code && progress.passed_at);
  if (!row.finished_at) {
    const at = ports.now().toISOString();
    await ports.attempts.finish(row.id, { percent: score.percent, passed: score.passed }, at);
    const old = await ports.progress.find(ports.userId, step.code);
    await ports.progress.save(ports.userId, step, progressAfterAttempt(old, score.percent, score.passed, at), at);
    const changes = mistakeChanges(content, row);
    if (changes.fixed.length) await ports.mistakes.fix(ports.userId, changes.fixed, at);
    if (changes.wrong.length) await ports.mistakes.record(ports.userId, changes.wrong, at);
  }
  const next = nextStepOf(content.steps, step.code);
  const after = await ports.progress.list(ports.userId);
  return {
    ...refOf(step),
    titleVi: step.title_vi,
    titleEn: step.title_en,
    percent: score.percent,
    passed: score.passed,
    correct: score.correct,
    counted: score.counted,
    total: row.item_refs.length,
    wrong: score.graded
      .filter((entry) => entry.answer?.counted !== false && !entry.answer?.correct)
      .map((entry) => {
        const item = content.items.get(entry.ref)!;
        return { index: entry.index, item: item.body, label: itemLabel(item.body), audioUrl: ports.content.audioUrl(item.audio_path) };
      }),
    opened: score.passed && !wasPassed && next ? refOf(next) : null,
    next: next ? refOf(next) : null,
    unitDone: unitDoneOf(content, step, score.passed, after),
    hasCards: step.kind === "learn" || step.kind === "review",
  };
}

/** Saved result of a passed step, for reopening it. Writes nothing: the attempt is already finished. */
export async function readLastPronunciationResult(ports: PronunciationPorts, code: string): Promise<PronResult | null> {
  const [row, progress, content] = await Promise.all([
    ports.attempts.findLastFinished(ports.userId, code),
    ports.progress.find(ports.userId, code),
    ports.content.content(),
  ]);
  // Re-seeded content may have dropped items of an old attempt: nothing to show then.
  if (!row || !progress?.passed_at || !row.item_refs.every((ref) => content.items.has(ref))) return null;
  return finishPronunciationAttempt(ports, row.id);
}
