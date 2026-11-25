// F8: pronunciation path service. Content (units, steps, items) is read from the Content project and kept
// in memory for a few minutes; what the learner did lives in pronunciation_progress / _attempts / _mistakes.
// The server grades every answer; only the first answer of each item counts toward the step's percent.
import { contentDb } from "../content/client";
import { ConflictError, NotFoundError } from "../errors";
import { getTranscriber } from "../ws/speech";
import type { UserContext } from "../user-context";
import {
  audioBeforeAnswer,
  gradeItem,
  gradeSay,
  itemForLearner,
  itemLabel,
  PASS_PERCENT,
  plainWord,
  scorePercent,
  type PronAnswer,
  type PronItem,
  type PronItemType,
  type PronItemView,
} from "./grade";
import {
  composeReview,
  currentStep,
  nextStepOf,
  pathOrder,
  PRON_UNITS,
  reviewCardSteps,
  stepStates,
  unitStepCounts,
  type PronProgressRow,
  type PronStepKind,
  type PronStepState,
} from "./path";

type CardRow = { heading: string; body?: string; split?: [string, string][]; examples: { word: string; ipa: string; note?: string; audio_path?: string | null }[] };
type UnitRow = { id: string; unit_no: number; name_vi: string; name_en: string };
type StepRow = {
  id: string; version: number; unit_no: number; step_no: number; code: string; kind: PronStepKind; title_vi: string; title_en: string;
  minutes: number; cards: CardRow[]; item_types: PronItemType[]; item_count: number;
};
type ItemRow = { id: string; step_id: string; step_code: string; position: number; type: PronItemType; body: PronItem; audio_path: string | null };
type Step = StepRow & { unitNo: number; stepNo: number };
type StoredAnswer = { value: PronAnswer | { heard: string }; correct: boolean; counted: boolean };
type AttemptRow = { id: string; step_ref: string; step_code: string; item_refs: string[]; answers: Record<string, StoredAnswer>; percent: number | null; passed: boolean | null; finished_at: string | null };

export type PronCard = { heading: string; body?: string; split?: [string, string][]; examples: { word: string; ipa: string; note?: string; audioUrl: string | null }[] };
export type PronStepRef = { code: string; unitNo: number; no: number; kind: PronStepKind };
export type PronPathStep = PronStepRef & {
  titleVi: string; titleEn: string; minutes: number; cardCount: number; itemCount: number; types: PronItemType[];
  state: PronStepState; best: number | null; last: number | null;
};
export type PronPathUnit = { no: number; nameVi: string | null; nameEn: string | null; available: boolean; stepCount: number; done: number };
export type PronPathView = {
  units: PronPathUnit[];
  steps: PronPathStep[];
  current: string | null;
  header: { unitNo: number; stepNo: number; stepTotal: number; unitsDone: number; stepsDone: number; stepsTotal: number };
  mistakes: { count: number; labels: string[] };
};
export type PronStepView = PronPathStep & { unitNameVi: string; unitNameEn: string; cards: PronCard[]; next: PronStepRef | null };
export type PronLearnerItem = PronItemView & { index: number; audioUrl: string | null };
export type PronCheck = { correct: boolean; first: boolean; counted: boolean; item: PronItem; audioUrl: string | null };
export type PronSayCheck = PronCheck & { available: boolean; heard: string | null; score: number | null };
export type PronWrongItem = { index: number; item: PronItem; label: string; audioUrl: string | null };
export type PronResult = PronStepRef & {
  titleVi: string; titleEn: string; percent: number; passed: boolean; correct: number; counted: number; total: number;
  wrong: PronWrongItem[]; opened: PronStepRef | null; next: PronStepRef | null; unitDone: { unitNo: number; average: number; steps: number } | null; hasCards: boolean;
};

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

// ---- Content, cached ----

type Content = { units: UnitRow[]; steps: Step[]; byCode: Map<string, Step>; items: Map<string, ItemRow>; itemsByStep: Map<string, ItemRow[]> };
let cache: { at: number; content: Content } | null = null;
const CACHE_MS = 5 * 60_000;

/** Drops the cached content (tests, after a seed). */
export function clearPronunciationCache() {
  cache = null;
}

async function content(): Promise<Content> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.content;
  const db = contentDb();
  const [units, steps, items] = await Promise.all([
    db.from("pronunciation_units").select("id, unit_no, name_vi, name_en").is("archived_at", null).order("unit_no").then((r) => check<UnitRow[]>(r)),
    db.from("pronunciation_steps").select("id, version, unit_no, step_no, code, kind, title_vi, title_en, minutes, cards, item_types, item_count").is("archived_at", null).then((r) => check<StepRow[]>(r)),
    db.from("pronunciation_items").select("id, step_id, step_code, position, type, body, audio_path").is("archived_at", null).order("position").limit(5000).then((r) => check<ItemRow[]>(r)),
  ]);
  const ordered = pathOrder(steps.map((s) => ({ ...s, unitNo: s.unit_no, stepNo: s.step_no })));
  const itemsByStep = new Map<string, ItemRow[]>();
  for (const it of items) itemsByStep.set(it.step_code, [...(itemsByStep.get(it.step_code) ?? []), it]);
  const value: Content = { units, steps: ordered, byCode: new Map(ordered.map((s) => [s.code, s])), items: new Map(items.map((i) => [i.id, i])), itemsByStep };
  cache = { at: Date.now(), content: value };
  return value;
}

const audioUrl = (path: string | null | undefined) => (path ? contentDb().storage.from("audio").getPublicUrl(path).data.publicUrl : null);

const refOf = (s: Step): PronStepRef => ({ code: s.code, unitNo: s.unitNo, no: s.stepNo, kind: s.kind });

const cardsOf = (rows: CardRow[]): PronCard[] =>
  rows.map((c) => ({ ...c, examples: c.examples.map(({ audio_path, ...ex }) => ({ ...ex, audioUrl: audioUrl(audio_path) })) }));

// ---- Learner state ----

async function progressRows(ctx: UserContext): Promise<PronProgressRow[]> {
  return check(await ctx.db.from("pronunciation_progress").select("step_code, best_percent, last_percent, passed_at").eq("user_id", ctx.userId));
}

type MistakeRow = { item_ref: string; step_code: string; unit_no: number; label: string; wrong_count: number; fixed_at: string | null };
async function openMistakes(ctx: UserContext, unitNo?: number): Promise<MistakeRow[]> {
  let query = ctx.db.from("pronunciation_mistakes").select("item_ref, step_code, unit_no, label, wrong_count, fixed_at").eq("user_id", ctx.userId).is("fixed_at", null);
  if (unitNo !== undefined) query = query.eq("unit_no", unitNo);
  return check(await query.order("last_wrong_at", { ascending: false }).limit(200));
}

function pathStep(s: Step, status: { state: PronStepState; best: number | null; last: number | null } | undefined): PronPathStep {
  const review = s.kind === "review";
  return {
    ...refOf(s), titleVi: s.title_vi, titleEn: s.title_en, minutes: s.minutes,
    // A review reminds of 2 cards of the unit before; its items come from the mistake log (8 or more).
    cardCount: review ? 2 : s.cards.length, itemCount: review ? Math.max(8, s.item_count) : s.item_count, types: s.item_types,
    state: status?.state ?? "locked", best: status?.best ?? null, last: status?.last ?? null,
  };
}

export async function readPronunciationPath(ctx: UserContext): Promise<PronPathView> {
  const [c, progress, mistakes] = await Promise.all([content(), progressRows(ctx), openMistakes(ctx)]);
  const states = stepStates(c.steps, progress);
  const counts = unitStepCounts(c.steps);
  const steps = c.steps.map((s) => pathStep(s, states.get(s.code)));
  const units: PronPathUnit[] = Array.from({ length: PRON_UNITS }, (_, no) => {
    const row = c.units.find((u) => u.unit_no === no);
    const mine = steps.filter((s) => s.unitNo === no);
    return { no, nameVi: row?.name_vi ?? null, nameEn: row?.name_en ?? null, available: mine.length > 0, stepCount: counts[no], done: mine.filter((s) => s.state === "done").length };
  });
  const current = currentStep(c.steps, states);
  const stepsDone = steps.filter((s) => s.state === "done").length;
  // Every loaded step passed: the learner waits at the first unit without content (8 = the whole path).
  const waitingUnit = units.find((u) => u.done < u.stepCount)?.no ?? PRON_UNITS;
  return {
    units,
    steps,
    current: current?.code ?? null,
    header: {
      unitNo: current?.unitNo ?? waitingUnit,
      stepNo: current?.stepNo ?? 0,
      stepTotal: counts[current?.unitNo ?? waitingUnit] ?? 0,
      unitsDone: units.filter((u) => u.available && u.done === u.stepCount).length,
      stepsDone,
      stepsTotal: counts.reduce((a, b) => a + b, 0),
    },
    mistakes: { count: mistakes.length, labels: [...new Set(mistakes.map((m) => m.label))].slice(0, 6) },
  };
}

/** The step "Phát âm: bước tiếp theo" of the road opens: the current step, or null when every loaded step is passed. */
export async function nextPronunciationStep(ctx: UserContext): Promise<{ code: string | null }> {
  const [c, progress] = await Promise.all([content(), progressRows(ctx)]);
  return { code: currentStep(c.steps, stepStates(c.steps, progress))?.code ?? null };
}

async function stepOrThrow(code: string): Promise<{ c: Content; step: Step }> {
  const c = await content();
  const step = c.byCode.get(code);
  if (!step) throw new NotFoundError("Pronunciation step not found");
  return { c, step };
}

/** The 2 rule cards a review step repeats: the first card of the learn steps of the unit before with the most open mistakes. */
function reviewCards(c: Content, step: Step, mistakes: MistakeRow[]): CardRow[] {
  const learn = c.steps.filter((s) => s.unitNo === step.unitNo - 1 && s.kind === "learn");
  const codes = reviewCardSteps(learn.map((s) => s.code), mistakes.map((m) => m.step_code));
  return codes.map((code) => c.byCode.get(code)?.cards[0]).filter((card): card is CardRow => Boolean(card));
}

export async function readPronunciationStep(ctx: UserContext, code: string): Promise<PronStepView> {
  const { c, step } = await stepOrThrow(code);
  const [progress, mistakes] = await Promise.all([progressRows(ctx), step.kind === "review" ? openMistakes(ctx, step.unitNo - 1) : Promise.resolve([])]);
  const states = stepStates(c.steps, progress);
  const unit = c.units.find((u) => u.unit_no === step.unitNo);
  const next = nextStepOf(c.steps, code);
  return {
    ...pathStep(step, states.get(code)),
    unitNameVi: unit?.name_vi ?? "",
    unitNameEn: unit?.name_en ?? "",
    cards: cardsOf(step.kind === "review" ? reviewCards(c, step, mistakes) : step.cards),
    next: next ? refOf(next) : null,
  };
}

/** Item refs of one run: the step's items, or for a review the mistakes of the unit before, topped up. */
async function runItems(ctx: UserContext, c: Content, step: Step): Promise<string[]> {
  const own = (c.itemsByStep.get(step.code) ?? []).map((i) => i.id);
  if (step.kind !== "review") return own;
  const mistakes = (await openMistakes(ctx, step.unitNo - 1)).map((m) => m.item_ref).filter((ref) => c.items.has(ref));
  const unitCheck = c.steps.find((s) => s.unitNo === step.unitNo - 1 && s.kind === "check");
  const checkRefs = unitCheck ? (c.itemsByStep.get(unitCheck.code) ?? []).map((i) => i.id) : [];
  return composeReview(mistakes, own, checkRefs);
}

const learnerItem = (row: ItemRow, index: number): PronLearnerItem => ({
  ...itemForLearner(row.body),
  index,
  audioUrl: audioBeforeAnswer(row.type) ? audioUrl(row.audio_path) : null,
});

/** Starts a run of a step (an unfinished run of the same step is dropped). A locked step cannot start. */
export async function startPronunciationAttempt(ctx: UserContext, code: string): Promise<{ id: string; items: PronLearnerItem[] }> {
  const { c, step } = await stepOrThrow(code);
  const states = stepStates(c.steps, await progressRows(ctx));
  if (states.get(code)?.state === "locked") throw new ConflictError("Pass the step before to open this one");
  const refs = await runItems(ctx, c, step);
  if (!refs.length) throw new NotFoundError("This step has no items yet");
  check(await ctx.db.from("pronunciation_attempts").delete().eq("user_id", ctx.userId).eq("step_code", code).is("finished_at", null));
  const row = check<{ id: string }>(
    await ctx.db.from("pronunciation_attempts").insert({ user_id: ctx.userId, step_ref: step.id, step_code: code, content_version: step.version, item_refs: refs }).select("id").single(),
  );
  return { id: row.id, items: refs.map((ref, i) => learnerItem(c.items.get(ref)!, i)) };
}

async function attemptRow(ctx: UserContext, id: string): Promise<AttemptRow> {
  const row = check<AttemptRow | null>(
    await ctx.db.from("pronunciation_attempts").select("id, step_ref, step_code, item_refs, answers, percent, passed, finished_at").eq("id", id).maybeSingle(),
  );
  if (!row) throw new NotFoundError("Attempt not found");
  return row;
}

async function attemptItem(ctx: UserContext, attemptId: string, index: number) {
  const [row, c] = await Promise.all([attemptRow(ctx, attemptId), content()]);
  const ref = row.item_refs[index];
  const item = ref ? c.items.get(ref) : undefined;
  if (!item) throw new NotFoundError("Item not found");
  return { row, item };
}

/** Saves the first answer of an item; later answers (the "redo wrong items" round) are graded but not saved. */
async function saveFirst(ctx: UserContext, row: AttemptRow, index: number, answer: StoredAnswer): Promise<boolean> {
  if (row.finished_at || row.answers[String(index)]) return false;
  const answers = { ...row.answers, [String(index)]: answer };
  check(await ctx.db.from("pronunciation_attempts").update({ answers }).eq("id", row.id));
  return true;
}

/** Grades one answer. `{ skip: true }` (say items: "skip this one") counts as wrong. */
export async function answerPronunciationItem(ctx: UserContext, attemptId: string, input: { index: number; value: PronAnswer }): Promise<PronCheck> {
  const { row, item } = await attemptItem(ctx, attemptId, input.index);
  const correct = gradeItem(item.body, input.value);
  const first = await saveFirst(ctx, row, input.index, { value: input.value, correct, counted: true });
  return { correct, first, counted: true, item: item.body, audioUrl: audioUrl(item.audio_path) };
}

/**
 * Grades a recording of a `say` item with the speech-to-text server (whisper, as in S4). Without one, the
 * item does not count toward the percent (no penalty). SPEECH_FIXTURE=1 (e2e) hears the right word.
 */
export async function sayPronunciationItem(
  ctx: UserContext,
  attemptId: string,
  input: { index: number; audio: Uint8Array; mimeType: string; durationMs: number },
): Promise<PronSayCheck> {
  const { row, item } = await attemptItem(ctx, attemptId, input.index);
  if (item.type !== "say") throw new ConflictError("Not a speaking item");
  const transcriber = getTranscriber();
  let heard: string | null = null;
  let score: number | null = null;
  if (transcriber?.name === "fixture") heard = plainWord(item.body.word ?? "");
  else if (transcriber && input.audio.length) {
    try {
      const result = await transcriber.transcribe(input.audio, { mimeType: input.mimeType, durationMs: input.durationMs, part: 0, index: input.index });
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

const unitOfCode = (code: string) => Number(code.slice(1, code.indexOf("-")));

/** Logs wrong first answers and marks right ones as fixed in the mistake log. */
async function updateMistakes(ctx: UserContext, c: Content, row: AttemptRow) {
  const now = new Date().toISOString();
  const wrong: ItemRow[] = [];
  const right: string[] = [];
  row.item_refs.forEach((ref, i) => {
    const answer = row.answers[String(i)];
    const item = c.items.get(ref);
    if (!item || (answer && !answer.counted)) return;
    if (answer?.correct) right.push(ref);
    else wrong.push(item);
  });
  if (right.length) check(await ctx.db.from("pronunciation_mistakes").update({ fixed_at: now }).eq("user_id", ctx.userId).in("item_ref", right).is("fixed_at", null));
  if (!wrong.length) return;
  const old = check<{ item_ref: string; wrong_count: number }[]>(
    await ctx.db.from("pronunciation_mistakes").select("item_ref, wrong_count").eq("user_id", ctx.userId).in("item_ref", wrong.map((w) => w.id)),
  );
  const counts = new Map(old.map((o) => [o.item_ref, o.wrong_count]));
  check(
    await ctx.db.from("pronunciation_mistakes").upsert(
      wrong.map((w) => ({
        user_id: ctx.userId, item_ref: w.id, step_code: w.step_code, unit_no: unitOfCode(w.step_code), label: itemLabel(w.body),
        wrong_count: (counts.get(w.id) ?? 0) + 1, last_wrong_at: now, fixed_at: null,
      })),
      { onConflict: "user_id,item_ref" },
    ),
  );
}

/** Ends a run: percent of first answers right (items never answered are wrong), progress, mistake log. Calling it again returns the same result. */
export async function finishPronunciationAttempt(ctx: UserContext, attemptId: string): Promise<PronResult> {
  const [row, c] = await Promise.all([attemptRow(ctx, attemptId), content()]);
  const step = c.byCode.get(row.step_code);
  if (!step) throw new NotFoundError("Pronunciation step not found");
  const graded = row.item_refs.map((ref, i) => ({ ref, i, answer: row.answers[String(i)] }));
  const counted = graded.filter((g) => !g.answer || g.answer.counted);
  const correct = counted.filter((g) => g.answer?.correct).length;
  const percent = scorePercent(correct, counted.length);
  const passed = percent >= PASS_PERCENT;

  const before = await progressRows(ctx);
  const wasPassed = before.some((p) => p.step_code === step.code && p.passed_at);
  if (!row.finished_at) {
    const now = new Date().toISOString();
    check(await ctx.db.from("pronunciation_attempts").update({ percent, passed, finished_at: now }).eq("id", row.id));
    const old = check<{ best_percent: number; tries: number; passed_at: string | null } | null>(
      await ctx.db.from("pronunciation_progress").select("best_percent, tries, passed_at").eq("user_id", ctx.userId).eq("step_code", step.code).maybeSingle(),
    );
    check(
      await ctx.db.from("pronunciation_progress").upsert(
        {
          user_id: ctx.userId, step_ref: step.id, step_code: step.code, best_percent: Math.max(old?.best_percent ?? 0, percent), last_percent: percent,
          tries: (old?.tries ?? 0) + 1, passed_at: old?.passed_at ?? (passed ? now : null), updated_at: now,
        },
        { onConflict: "user_id,step_code" },
      ),
    );
    await updateMistakes(ctx, c, row);
  }

  const next = nextStepOf(c.steps, step.code);
  const after = await progressRows(ctx);
  const unitSteps = c.steps.filter((s) => s.unitNo === step.unitNo);
  const best = new Map(after.map((p) => [p.step_code, p]));
  const unitPassed = unitSteps.every((s) => best.get(s.code)?.passed_at);
  return {
    ...refOf(step),
    titleVi: step.title_vi,
    titleEn: step.title_en,
    percent,
    passed,
    correct,
    counted: counted.length,
    total: row.item_refs.length,
    wrong: graded
      .filter((g) => g.answer?.counted !== false && !g.answer?.correct)
      .map((g) => {
        const item = c.items.get(g.ref)!;
        return { index: g.i, item: item.body, label: itemLabel(item.body), audioUrl: audioUrl(item.audio_path) };
      }),
    opened: passed && !wasPassed && next ? refOf(next) : null,
    next: next ? refOf(next) : null,
    unitDone:
      passed && step.kind === "check" && unitPassed
        ? { unitNo: step.unitNo, steps: unitSteps.length, average: Math.round(unitSteps.reduce((a, s) => a + (best.get(s.code)?.best_percent ?? 0), 0) / unitSteps.length) }
        : null,
    hasCards: step.kind === "learn" || step.kind === "review",
  };
}
