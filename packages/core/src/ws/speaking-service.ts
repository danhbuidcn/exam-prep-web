// S4 F1, F4, F5, F7: Speaking tests, answers (audio → speech to text → numbers), grading, Impromptu.
import { listOf, type ListSpec } from "@exam-prep/shared";
import { enqueue, runPending } from "../ai/jobs";
import { db } from "../db/admin";
import { ConflictError, NotFoundError } from "../errors";
import { awardXpOnce, testXpRef } from "../progress/service";
import type { UserContext } from "../user-context";
import { gradeSpeaking, PROMPT_VERSION, type GradeSpeakingInput, type SpeakingResult } from "./ai-handlers";
import { finalizeSpeaking, mistakeTypes } from "./finalize";
import { grammarTopicFor } from "./grammar-map";
import { aiQuota, check, countMistakes, failReason, insertFeedbackOnce, readJobs, requeueJob, userLang, waitingState, type GradeState } from "./jobs-state";
import { speechMetrics, type SpeechMetrics, type TimedWord } from "./metrics";
import { flattenQuestions, promptCatalog, speakingTest, speakingTests, testPrompts, type FlatQuestion, type SpeakingPrompt } from "./prompts-repo";
import { getTranscriber } from "./speech";
import { countWords, SPEAKING_MIN_WORDS } from "./text";

export const AUDIO_BUCKET = "speaking-audio";
const MAX_AUDIO_BYTES = 20 * 1024 * 1024;

type AttemptRow = {
  id: string; kind: "test" | "impromptu"; test_ref: string | null; prompt_ref: string | null; topic: string | null; parts: number[];
  status: "recording" | "submitted" | "abandoned"; submitted_at: string | null; ai_job_id: string | null; created_at: string;
};
type AnswerStatus = "recorded" | "silent" | "waiting_whisper" | "too_short" | "transcribed" | "skipped";
type AnswerRow = {
  id: string; part: number; answer_index: number; question: string | null; audio_path: string | null; duration_ms: number | null;
  status: AnswerStatus; transcript: string | null; words: TimedWord[] | null; metrics: SpeechMetrics | null;
};

const ATTEMPT_COLS = "id, kind, test_ref, prompt_ref, topic, parts, status, submitted_at, ai_job_id, created_at";
const ANSWER_COLS = "id, part, answer_index, question, audio_path, duration_ms, status, transcript, words, metrics";

// ---- F1 list ----

type SpeakingListItem = { name: string; part1: string[]; part2: string | null; part3: string | null };

/** L14: by test number, 12 per page; search the test name and its topics; one topic filter over the P1, P2 and P3 topics (`p1_food`, `p2_event`, `p3_opinion`). */
export const SPEAKING_LIST: ListSpec<SpeakingListItem> = {
  mode: "page",
  size: 12,
  text: (x) => `${x.name} ${[...x.part1, x.part2, x.part3].join(" ").replaceAll("_", " ")}`,
  filters: { topic: (x) => [...x.part1.map((c) => `p1_${c}`), `p2_${x.part2}`, `p3_${x.part3}`] },
};

export async function listSpeaking(ctx: UserContext, raw: Record<string, string | undefined> = {}) {
  const tests = await speakingTests();
  const attempts = check<{ id: string; test_ref: string | null; status: string; parts: number[] }[]>(
    await ctx.db.from("speaking_attempts").select("id, test_ref, status, parts").eq("kind", "test").order("created_at", { ascending: false }),
  );
  const done = new Set(attempts.filter((a) => a.status === "submitted").map((a) => a.test_ref));
  const openIds = attempts.filter((a) => a.status === "recording").map((a) => a.id);
  const counts = new Map<string, number>();
  if (openIds.length) {
    const rows = check<{ attempt_id: string }[]>(await ctx.db.from("speaking_submissions").select("attempt_id").in("attempt_id", openIds));
    for (const r of rows) counts.set(r.attempt_id, (counts.get(r.attempt_id) ?? 0) + 1);
  }
  const open = new Map<string, { id: string; parts: number[]; answered: number }>();
  for (const a of attempts) if (a.status === "recording" && a.test_ref && !open.has(a.test_ref)) open.set(a.test_ref, { id: a.id, parts: a.parts, answered: counts.get(a.id) ?? 0 });
  const fresh = new Set(tests.filter((t) => !done.has(t.id)).slice(-2).map((t) => t.id));
  const cards = tests.map((t) => ({
    id: t.id, name: t.name,
    part1: t.part1.map((p) => p.category ?? p.topic).filter(Boolean) as string[],
    part2: t.part2.category, part3: t.part3.category,
    done: done.has(t.id), isNew: fresh.has(t.id), open: open.get(t.id) ?? null,
  }));
  const ordered = [...cards].sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }) || (a.id < b.id ? -1 : 1));
  return { tests: cards, list: listOf(ordered, raw, SPEAKING_LIST), ...(await aiQuota(ctx)) };
}

// ---- F4 take ----

async function readAttempt(ctx: UserContext, id: string): Promise<{ attempt: AttemptRow; answers: AnswerRow[] }> {
  const attempt = check<AttemptRow | null>(await ctx.db.from("speaking_attempts").select(ATTEMPT_COLS).eq("id", id).maybeSingle());
  if (!attempt) throw new NotFoundError("Speaking attempt not found");
  const answers = check<AnswerRow[]>(await ctx.db.from("speaking_submissions").select(ANSWER_COLS).eq("attempt_id", id).order("answer_index"));
  return { attempt, answers };
}

async function promptsOf(attempt: AttemptRow): Promise<SpeakingPrompt[]> {
  if (attempt.kind === "test") return testPrompts(await speakingTest(attempt.test_ref!));
  const { speaking } = await promptCatalog();
  const p = speaking.find((x) => x.id === attempt.prompt_ref);
  if (!p) throw new NotFoundError("Prompt not found");
  return [p];
}

export async function startSpeaking(ctx: UserContext, input: { testId: string; parts: number[] }): Promise<{ attemptId: string }> {
  const test = await speakingTest(input.testId);
  const parts = [...new Set(input.parts)].filter((p) => p >= 1 && p <= 3).sort();
  if (!parts.length) throw new ConflictError("Pick at least one part");
  const open = check<{ id: string; parts: number[] }[]>(
    await ctx.db.from("speaking_attempts").select("id, parts").eq("kind", "test").eq("test_ref", test.id).eq("status", "recording").order("created_at", { ascending: false }).limit(1),
  )[0];
  if (open && open.parts.join() === parts.join()) return { attemptId: open.id };
  const row = check<{ id: string }>(await ctx.db.from("speaking_attempts").insert({ user_id: ctx.userId, kind: "test", test_ref: test.id, parts }).select("id").single());
  return { attemptId: row.id };
}

function publicAnswer(a: AnswerRow) {
  return { index: a.answer_index, part: a.part, status: a.status, durationMs: a.duration_ms, transcript: a.transcript, metrics: a.metrics, hasAudio: Boolean(a.audio_path) };
}

export async function speakingForTaking(ctx: UserContext, attemptId: string) {
  const { attempt, answers } = await readAttempt(ctx, attemptId);
  const prompts = await promptsOf(attempt);
  const questions = flattenQuestions(prompts, attempt.parts);
  const name = attempt.kind === "test" ? (await speakingTest(attempt.test_ref!)).name : attempt.topic ?? "Impromptu";
  return {
    attempt: { id: attempt.id, kind: attempt.kind, testId: attempt.test_ref, name, parts: attempt.parts, status: attempt.status },
    questions,
    toolkit: attempt.kind === "impromptu" ? prompts[0].toolkit : null,
    category: attempt.kind === "impromptu" ? prompts[0].category : null,
    answers: answers.map(publicAnswer),
  };
}

/** Speech to text + numbers for one stored answer. No transcriber → waiting_whisper (the answer stays saved). */
async function transcribeAnswer(row: { part: number; answer_index: number; duration_ms: number | null; audio_path: string | null }, audio?: Uint8Array, mimeType = "audio/webm") {
  const transcriber = getTranscriber();
  if (!transcriber) return { status: "waiting_whisper" as const };
  let bytes = audio;
  if (!bytes && row.audio_path) {
    const { data, error } = await db().storage.from(AUDIO_BUCKET).download(row.audio_path);
    if (error || !data) return { status: "waiting_whisper" as const };
    bytes = new Uint8Array(await data.arrayBuffer());
  }
  try {
    const { text, words } = await transcriber.transcribe(bytes ?? new Uint8Array(), { mimeType, durationMs: row.duration_ms ?? 0, part: row.part, index: row.answer_index });
    const metrics = speechMetrics(words);
    const status: AnswerStatus = countWords(text) < SPEAKING_MIN_WORDS ? "too_short" : "transcribed";
    return { status, transcript: text, words, metrics };
  } catch {
    return { status: "waiting_whisper" as const };
  }
}

/**
 * One answer. `silent` (measured in the browser) → stored as silent, no speech to text.
 * Audio goes to the private bucket (server key, after the attempt is checked to be the user's).
 */
export async function saveAnswer(
  ctx: UserContext,
  attemptId: string,
  input: { index: number; durationMs: number; silent: boolean; audio: Uint8Array | null; mimeType: string },
) {
  const { attempt } = await readAttempt(ctx, attemptId);
  if (attempt.status !== "recording") throw new ConflictError("Attempt already finished");
  const q = flattenQuestions(await promptsOf(attempt), attempt.parts).find((x) => x.index === input.index);
  if (!q) throw new NotFoundError("Question not found");
  if (input.audio && input.audio.byteLength > MAX_AUDIO_BYTES) throw new ConflictError("Audio too large");
  let audioPath: string | null = null;
  if (input.audio && input.audio.byteLength && !input.silent) {
    audioPath = `${ctx.userId}/${attemptId}/${input.index}.webm`;
    const { error } = await db().storage.from(AUDIO_BUCKET).upload(audioPath, input.audio, { contentType: input.mimeType || "audio/webm", upsert: true });
    if (error) throw new Error(`upload: ${error.message}`);
  }
  const base = { user_id: ctx.userId, attempt_id: attemptId, prompt_ref: q.promptRef, part: q.part, answer_index: q.index, question: q.text, audio_path: audioPath, duration_ms: input.durationMs };
  const processed = input.silent
    ? { status: "silent" as const }
    : await transcribeAnswer({ part: q.part, answer_index: q.index, duration_ms: input.durationMs, audio_path: audioPath }, input.audio ?? undefined, input.mimeType);
  const row = { ...base, transcript: null, words: null, metrics: null, ...processed };
  check(await ctx.db.from("speaking_submissions").upsert(row as never, { onConflict: "attempt_id,answer_index" }));
  return { index: q.index, status: row.status, transcript: row.transcript, metrics: row.metrics };
}

export async function skipAnswer(ctx: UserContext, attemptId: string, index: number) {
  const { attempt } = await readAttempt(ctx, attemptId);
  if (attempt.status !== "recording") throw new ConflictError("Attempt already finished");
  const q = flattenQuestions(await promptsOf(attempt), attempt.parts).find((x) => x.index === index);
  if (!q) throw new NotFoundError("Question not found");
  check(await ctx.db.from("speaking_submissions").upsert({ user_id: ctx.userId, attempt_id: attemptId, prompt_ref: q.promptRef, part: q.part, answer_index: index, question: q.text, status: "skipped" } as never, { onConflict: "attempt_id,answer_index" }));
  return { index, status: "skipped" as const };
}

/** Grades the whole sitting once every answer is processed; answers still waiting for speech to text hold it back. */
async function enqueueIfReady(ctx: UserContext, attempt: AttemptRow, answers: AnswerRow[]): Promise<string | null> {
  if (attempt.ai_job_id) return attempt.ai_job_id;
  if (answers.some((a) => a.status === "waiting_whisper" || a.status === "recorded")) return null;
  const graded = answers.filter((a) => a.status === "transcribed");
  if (!graded.length) return null;
  const input: GradeSpeakingInput = {
    promptVersion: PROMPT_VERSION,
    parts: attempt.parts,
    answers: graded.map((a) => ({
      index: a.answer_index, part: a.part, question: a.question ?? "", transcript: a.transcript ?? "",
      metrics: { wpm: a.metrics?.wpm ?? 0, pauses: a.metrics?.pauses ?? 0, fillers: Object.values(a.metrics?.fillers ?? {}).reduce((x, y) => x + y, 0), confidence: a.metrics?.confidence ?? null },
    })),
    lang: await userLang(ctx),
  };
  const { jobId } = await enqueue(gradeSpeaking.kind, input, ctx.userId);
  check(await ctx.db.from("speaking_attempts").update({ ai_job_id: jobId }).eq("id", attempt.id));
  return jobId;
}

/** Last answer saved → submit: unanswered questions count as skipped, +20 XP once, grading queued. */
export async function finishSpeaking(ctx: UserContext, attemptId: string) {
  const { attempt, answers } = await readAttempt(ctx, attemptId);
  if (attempt.status === "submitted") return { attemptId, xp: 0 };
  const questions = flattenQuestions(await promptsOf(attempt), attempt.parts);
  const have = new Set(answers.map((a) => a.answer_index));
  const missing = questions.filter((q) => !have.has(q.index));
  if (missing.length) {
    check(await ctx.db.from("speaking_submissions").insert(missing.map((q) => ({ user_id: ctx.userId, attempt_id: attemptId, prompt_ref: q.promptRef, part: q.part, answer_index: q.index, question: q.text, status: "skipped" as const }))));
  }
  check(await ctx.db.from("speaking_attempts").update({ status: "submitted", submitted_at: new Date().toISOString() }).eq("id", attemptId));
  const fresh = await readAttempt(ctx, attemptId);
  await enqueueIfReady(ctx, fresh.attempt, fresh.answers);
  // Impromptu topics are one-offs (ref = attempt); a test retake with the same parts pays nothing.
  const ref = attempt.kind === "test" && attempt.test_ref ? testXpRef(attempt.test_ref, attempt.parts) : attemptId;
  const xp = (await awardXpOnce(ctx, "speaking_submit", ref)) ? 20 : 0;
  return { attemptId, xp };
}

// ---- F5 result ----

export type SpeakingState = GradeState | "waiting_whisper" | "none" | "recording";

async function materialize(ctx: UserContext, attempt: AttemptRow, answers: AnswerRow[]) {
  if (!attempt.ai_job_id) return;
  const job = (await readJobs([attempt.ai_job_id])).get(attempt.ai_job_id);
  if (!job || job.status !== "done") return;
  const graded = answers.filter((a) => a.status === "transcribed").map((a) => ({ index: a.answer_index, part: a.part, transcript: a.transcript ?? "" }));
  let result;
  try {
    result = finalizeSpeaking(gradeSpeaking.schema.parse(job.result), graded);
  } catch {
    return;
  }
  const feedbackId = await insertFeedbackOnce({ user_id: ctx.userId, skill: "speaking", kind: "grade_speaking", attempt_id: attempt.id, ai_job_id: job.id, overall: result.bands.overall, result, lang: await userLang(ctx) });
  if (feedbackId) await countMistakes(ctx.userId, "speaking", feedbackId, mistakeTypes(result.issues));
}

export async function speakingResult(ctx: UserContext, attemptId: string) {
  const { attempt, answers } = await readAttempt(ctx, attemptId);
  const questions = flattenQuestions(await promptsOf(attempt), attempt.parts);
  const fb = check<{ id: string; overall: number; result: SpeakingResult } | null>(await ctx.db.from("feedback").select("id, overall, result").eq("attempt_id", attemptId).maybeSingle());
  const job = attempt.ai_job_id ? (await readJobs([attempt.ai_job_id])).get(attempt.ai_job_id) : undefined;
  let state: SpeakingState;
  if (fb) state = "done";
  else if (attempt.status === "recording") state = "recording";
  else if (answers.some((a) => a.status === "waiting_whisper")) state = "waiting_whisper";
  else if (!answers.some((a) => a.status === "transcribed")) state = "none";
  else state = await waitingState(ctx, job);
  const name = attempt.kind === "test" ? (await speakingTest(attempt.test_ref!)).name : attempt.topic ?? "Impromptu";
  return {
    attempt: { id: attempt.id, kind: attempt.kind, testId: attempt.test_ref, name, parts: attempt.parts, status: attempt.status, submittedAt: attempt.submitted_at },
    state,
    failReason: state === "failed" ? failReason(job?.last_error ?? null) : null,
    answers: questions.map((q: FlatQuestion) => {
      const a = answers.find((x) => x.answer_index === q.index);
      return { index: q.index, part: q.part, question: q.text, cue: q.cue, status: a?.status ?? "skipped", transcript: a?.transcript ?? null, words: a?.words ?? null, metrics: a?.metrics ?? null, durationMs: a?.duration_ms ?? null, hasAudio: Boolean(a?.audio_path) };
    }),
    feedback: fb ? { id: fb.id, overall: Number(fb.overall), result: { ...fb.result, issues: fb.result.issues.map((i) => ({ ...i, grammarTopic: grammarTopicFor(i.type) })) } } : null,
  };
}

/** Every 15 s while pending: retry speech to text for waiting answers, queue grading, run due jobs, store the result. */
export async function refreshSpeaking(ctx: UserContext, attemptId: string) {
  let { attempt, answers } = await readAttempt(ctx, attemptId);
  if (attempt.status !== "submitted") return speakingResult(ctx, attemptId);
  const waiting = answers.filter((a) => a.status === "waiting_whisper");
  if (waiting.length && getTranscriber()) {
    for (const a of waiting) {
      const processed = await transcribeAnswer(a);
      if (processed.status !== "waiting_whisper") check(await ctx.db.from("speaking_submissions").update(processed as never).eq("id", a.id));
    }
    ({ attempt, answers } = await readAttempt(ctx, attemptId));
  }
  const jobId = await enqueueIfReady(ctx, attempt, answers);
  if (jobId) {
    const hasFeedback = check<{ id: string }[]>(await ctx.db.from("feedback").select("id").eq("attempt_id", attemptId)).length > 0;
    if (!hasFeedback) {
      await runPending({ max: 3 });
      await materialize(ctx, { ...attempt, ai_job_id: jobId }, answers);
    }
  }
  return speakingResult(ctx, attemptId);
}

export async function regradeSpeaking(ctx: UserContext, attemptId: string) {
  const { attempt } = await readAttempt(ctx, attemptId);
  if (!attempt.ai_job_id) throw new ConflictError("Nothing to regrade");
  await requeueJob(attempt.ai_job_id);
  return refreshSpeaking(ctx, attemptId);
}

/** Short-lived link to play one of the user's own answers. */
export async function answerAudioUrl(ctx: UserContext, attemptId: string, index: number): Promise<string> {
  const row = check<{ audio_path: string | null } | null>(await ctx.db.from("speaking_submissions").select("audio_path").eq("attempt_id", attemptId).eq("answer_index", index).maybeSingle());
  if (!row?.audio_path) throw new NotFoundError("No audio");
  const { data, error } = await db().storage.from(AUDIO_BUCKET).createSignedUrl(row.audio_path, 600);
  if (error || !data) throw new Error(error?.message ?? "sign failed");
  return data.signedUrl;
}

/** Speech to text only (F6 "Nói lại cả câu"): nothing is stored. */
export async function transcribeOnce(audio: Uint8Array, mimeType: string, durationMs: number) {
  const transcriber = getTranscriber();
  if (!transcriber) return { status: "unavailable" as const };
  try {
    const { text } = await transcriber.transcribe(audio, { mimeType, durationMs, part: 1, index: 0 });
    return { status: "done" as const, text };
  } catch {
    return { status: "unavailable" as const };
  }
}

// ---- F7 Impromptu ----

/** Random Impromptu topic of a part (and category), not one of the last 5 used. */
export async function spinImpromptu(ctx: UserContext, input: { part: number; category?: string | null }) {
  const { speaking } = await promptCatalog();
  const pool = speaking.filter((p) => p.impromptu && p.part === input.part && (!input.category || p.category === input.category));
  if (!pool.length) throw new NotFoundError("No topic for this filter");
  const recent = check<{ prompt_ref: string | null }[]>(
    await ctx.db.from("speaking_attempts").select("prompt_ref").eq("kind", "impromptu").order("created_at", { ascending: false }).limit(5),
  ).map((r) => r.prompt_ref);
  const fresh = pool.filter((p) => !recent.includes(p.id));
  const list = fresh.length ? fresh : pool;
  const pick = list[Math.floor(Math.random() * list.length)];
  return { id: pick.id, part: pick.part, topic: pick.topic, category: pick.category, title: pick.cue_card?.title ?? pick.topic ?? "", questions: pick.questions.map((q) => q.text), cue: pick.cue_card };
}

export async function startImpromptu(ctx: UserContext, promptId: string): Promise<{ attemptId: string }> {
  const { speaking } = await promptCatalog();
  const p = speaking.find((x) => x.id === promptId && x.impromptu);
  if (!p) throw new NotFoundError("Prompt not found");
  const row = check<{ id: string }>(
    await ctx.db.from("speaking_attempts").insert({ user_id: ctx.userId, kind: "impromptu", prompt_ref: p.id, topic: p.cue_card?.title ?? p.topic, parts: [p.part] }).select("id").single(),
  );
  return { attemptId: row.id };
}

export async function impromptuHistory(ctx: UserContext) {
  const rows = check<(AttemptRow & { feedback: { overall: number }[] })[]>(
    await ctx.db.from("speaking_attempts").select(`${ATTEMPT_COLS}, feedback(overall)`).eq("kind", "impromptu").order("created_at", { ascending: false }).limit(50) as never,
  );
  return rows.map((r) => ({ id: r.id, createdAt: r.created_at, part: r.parts[0], topic: r.topic, status: r.status, band: r.feedback?.[0] ? Number(r.feedback[0].overall) : null }));
}
