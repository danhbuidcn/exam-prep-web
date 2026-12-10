import { AppError } from "@exam-prep/shared";
import { UNIT_TOPICS } from "../../learning-road";
import { failReason, type GradeState } from "../domain/grading-jobs";
import { SHORT_PROMPTS, canSubmitShort, shortModeOf, type ShortMode } from "../domain/short-text";
import { countWords, splitSentences } from "../domain/text";
import {
  SHORT_PROMPT_VERSION,
  SHORT_WRITING_JOB,
  finalizeShort,
  shortResultSchema,
  type GradeShortInput,
  type ShortResult,
} from "../domain/short-result";
import type { GradingJobs, ShortWritingRow, ShortWritingStore } from "../domain/ws-repository";
import { aiQuota, waitingState } from "./grading";

const MAX_CHARS = 5000;

export type ShortWritingPorts = { shortWriting: ShortWritingStore; jobs: GradingJobs; userId: string; now: () => Date };

type Row = ShortWritingRow & { mode: ShortMode; result: ShortResult | null };

export type ShortWritingView = {
  id: string;
  mode: ShortMode;
  unit: number;
  variant: number;
  grammar: string;
  topic: string;
  text: string;
  wordCount: number;
  savedAt: string | null;
  state: "draft" | GradeState;
  failReason: string | null;
  result: ShortResult | null;
  aiAvailable: boolean;
  quotaOk: boolean;
};

export async function readRow(ports: ShortWritingPorts, id: string): Promise<Row> {
  const row = (await ports.shortWriting.find(id)) as Row | null;
  if (!row) throw new AppError("short_writing_not_found");
  return row;
}

export async function view(ports: ShortWritingPorts, row: Row): Promise<ShortWritingView> {
  const job = row.ai_job_id ? (await ports.jobs.read([row.ai_job_id])).get(row.ai_job_id) : undefined;
  const state: ShortWritingView["state"] =
    row.status === "draft"
      ? "draft"
      : row.status === "graded"
        ? "done"
        : row.status === "failed"
          ? "failed"
          : await waitingState(ports.jobs, ports.userId, job);
  return {
    id: row.id,
    mode: row.mode,
    unit: row.unit,
    variant: row.variant,
    grammar: SHORT_PROMPTS[row.unit].grammar,
    topic: UNIT_TOPICS[row.unit - 1],
    text: row.text,
    wordCount: row.word_count,
    savedAt: row.saved_at,
    state,
    failReason: state === "failed" ? failReason(job?.last_error ?? null) : null,
    result: row.result ?? null,
    ...(await aiQuota(ports.jobs, ports.userId)),
  };
}

export async function openShortWriting(ports: ShortWritingPorts, unit: number, opts: { fresh?: boolean } = {}): Promise<ShortWritingView> {
  if (!SHORT_PROMPTS[unit]) throw new AppError("no_short_writing_in_unit");
  const rows = await ports.shortWriting.ofUnit(unit);
  const open = rows.find((r) => r.status === "draft");
  if (open && !opts.fresh) return view(ports, await readRow(ports, open.id));
  if (open) await ports.shortWriting.remove(open.id);
  const submitted = rows.filter((r) => r.status !== "draft").length;
  const variant = submitted % SHORT_PROMPTS[unit].tasks.length;
  const row = (await ports.shortWriting.create(ports.userId, { unit, mode: shortModeOf(unit), variant })) as Row;
  return view(ports, row);
}

export async function saveShortWritingDraft(ports: ShortWritingPorts, id: string, input: { text: string }): Promise<{ savedAt: string }> {
  const row = await readRow(ports, id);
  if (row.status !== "draft") throw new AppError("already_submitted");
  const savedAt = ports.now().toISOString();
  const value = input.text.slice(0, MAX_CHARS);
  await ports.shortWriting.update(id, { text: value, word_count: countWords(value), saved_at: savedAt });
  return { savedAt };
}

export async function submitShortWriting(ports: ShortWritingPorts, id: string, input: { text: string }): Promise<ShortWritingView> {
  const row = await readRow(ports, id);
  if (row.status !== "draft") throw new AppError("already_submitted");
  const value = input.text.slice(0, MAX_CHARS);
  if (!canSubmitShort(row.mode, value)) throw new AppError("text_too_short");
  const prompt = SHORT_PROMPTS[row.unit];
  const job: GradeShortInput = {
    promptVersion: SHORT_PROMPT_VERSION,
    mode: row.mode,
    task: prompt.tasks[row.variant] ?? prompt.tasks[0],
    grammar: prompt.grammarEn,
    wordCount: countWords(value),
    sentences: splitSentences(value),
    lang: await ports.jobs.lang(ports.userId),
  };
  const jobId = await ports.jobs.enqueue(SHORT_WRITING_JOB, job, ports.userId);
  const now = ports.now().toISOString();
  await ports.shortWriting.update(id, {
    text: value,
    word_count: job.wordCount,
    status: "grading",
    submitted_at: now,
    saved_at: now,
    ai_job_id: jobId,
  });
  return refreshShortWriting(ports, id);
}

export async function materialize(ports: ShortWritingPorts, row: Row): Promise<void> {
  if (row.status !== "grading" || !row.ai_job_id) return;
  const job = (await ports.jobs.read([row.ai_job_id])).get(row.ai_job_id);
  if (!job || (job.status !== "done" && job.status !== "failed")) return;
  let patch: Partial<Row> = { status: "failed" };
  if (job.status === "done") {
    try {
      const result = finalizeShort(shortResultSchema.parse(job.result));
      patch = { status: "graded", score: result.score, result };
    } catch {}
  }
  await ports.shortWriting.finishGrading(row.id, patch);
}

export async function shortWritingResult(ports: ShortWritingPorts, id: string): Promise<ShortWritingView> {
  return view(ports, await readRow(ports, id));
}

export async function refreshShortWriting(ports: ShortWritingPorts, id: string): Promise<ShortWritingView> {
  const row = await readRow(ports, id);
  if (row.status === "grading") {
    await ports.jobs.runPending(3);
    await materialize(ports, row);
  }
  return shortWritingResult(ports, id);
}

export async function regradeShortWriting(ports: ShortWritingPorts, id: string): Promise<ShortWritingView> {
  const row = await readRow(ports, id);
  if (!row.ai_job_id || (row.status !== "failed" && row.status !== "grading")) throw new AppError("nothing_to_regrade");
  await ports.jobs.requeue(row.ai_job_id);
  await ports.shortWriting.update(id, { status: "grading" });
  return refreshShortWriting(ports, id);
}
