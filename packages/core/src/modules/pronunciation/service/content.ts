import { contentDb } from "../../../platform/database/content-client";
import type { UserContext } from "../../../platform/user-context";
import { pathOrder, type PronProgressRow, type PronStepState } from "../path";
import { check } from "../../../platform/database/check-result";
import { CardRow, ItemRow, PronCard, PronPathStep, PronStepRef, Step, StepRow, UnitRow } from "./types";

export type Content = {
  units: UnitRow[];
  steps: Step[];
  byCode: Map<string, Step>;
  items: Map<string, ItemRow>;
  itemsByStep: Map<string, ItemRow[]>;
};
export let cache: { at: number; content: Content } | null = null;
export const CACHE_MS = 5 * 60_000;

export function clearPronunciationCache() {
  cache = null;
}

export async function content(): Promise<Content> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.content;
  const db = contentDb();
  const [units, steps, items] = await Promise.all([
    db
      .from("pronunciation_units")
      .select("id, unit_no, name_vi, name_en")
      .is("archived_at", null)
      .order("unit_no")
      .then((r) => check<UnitRow[]>(r)),
    db
      .from("pronunciation_steps")
      .select("id, version, unit_no, step_no, code, kind, title_vi, title_en, minutes, cards, item_types, item_count")
      .is("archived_at", null)
      .then((r) => check<StepRow[]>(r)),
    db
      .from("pronunciation_items")
      .select("id, step_id, step_code, position, type, body, audio_path")
      .is("archived_at", null)
      .order("position")
      .limit(5000)
      .then((r) => check<ItemRow[]>(r)),
  ]);
  const ordered = pathOrder(steps.map((s) => ({ ...s, unitNo: s.unit_no, stepNo: s.step_no })));
  const itemsByStep = new Map<string, ItemRow[]>();
  for (const it of items) itemsByStep.set(it.step_code, [...(itemsByStep.get(it.step_code) ?? []), it]);
  const value: Content = {
    units,
    steps: ordered,
    byCode: new Map(ordered.map((s) => [s.code, s])),
    items: new Map(items.map((i) => [i.id, i])),
    itemsByStep,
  };
  cache = { at: Date.now(), content: value };
  return value;
}

export const audioUrl = (path: string | null | undefined) =>
  path ? contentDb().storage.from("audio").getPublicUrl(path).data.publicUrl : null;

export const refOf = (s: Step): PronStepRef => ({ code: s.code, unitNo: s.unitNo, no: s.stepNo, kind: s.kind });

export const cardsOf = (rows: CardRow[]): PronCard[] =>
  rows.map((c) => ({ ...c, examples: c.examples.map(({ audio_path, ...ex }) => ({ ...ex, audioUrl: audioUrl(audio_path) })) }));

export async function progressRows(ctx: UserContext): Promise<PronProgressRow[]> {
  return check(
    await ctx.db.from("pronunciation_progress").select("step_code, best_percent, last_percent, passed_at").eq("user_id", ctx.userId),
  );
}

export type MistakeRow = {
  item_ref: string;
  step_code: string;
  unit_no: number;
  label: string;
  wrong_count: number;
  fixed_at: string | null;
};
export async function openMistakes(ctx: UserContext, unitNo?: number): Promise<MistakeRow[]> {
  let query = ctx.db
    .from("pronunciation_mistakes")
    .select("item_ref, step_code, unit_no, label, wrong_count, fixed_at")
    .eq("user_id", ctx.userId)
    .is("fixed_at", null);
  if (unitNo !== undefined) query = query.eq("unit_no", unitNo);
  return check(await query.order("last_wrong_at", { ascending: false }).limit(200));
}

export function pathStep(s: Step, status: { state: PronStepState; best: number | null; last: number | null } | undefined): PronPathStep {
  const review = s.kind === "review";
  return {
    ...refOf(s),
    titleVi: s.title_vi,
    titleEn: s.title_en,
    minutes: s.minutes,
    cardCount: review ? 2 : s.cards.length,
    itemCount: review ? Math.max(8, s.item_count) : s.item_count,
    types: s.item_types,
    state: status?.state ?? "locked",
    best: status?.best ?? null,
    last: status?.last ?? null,
  };
}
