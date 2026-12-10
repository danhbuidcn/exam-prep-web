import { AppError } from "@exam-prep/shared";
import type { UserContext } from "../../../platform/user-context";
import { itemLabel, PASS_PERCENT, scorePercent } from "../grade";
import { nextStepOf } from "../path";
import { check } from "../../../platform/database/check-result";
import { attemptRow } from "./attempt";
import { Content, audioUrl, content, progressRows, refOf } from "./content";
import { AttemptRow, ItemRow, PronResult } from "./types";

export const unitOfCode = (code: string) => Number(code.slice(1, code.indexOf("-")));

export async function updateMistakes(ctx: UserContext, c: Content, row: AttemptRow) {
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
  if (right.length)
    check(
      await ctx.db
        .from("pronunciation_mistakes")
        .update({ fixed_at: now })
        .eq("user_id", ctx.userId)
        .in("item_ref", right)
        .is("fixed_at", null),
    );
  if (!wrong.length) return;
  const old = check<{ item_ref: string; wrong_count: number }[]>(
    await ctx.db
      .from("pronunciation_mistakes")
      .select("item_ref, wrong_count")
      .eq("user_id", ctx.userId)
      .in(
        "item_ref",
        wrong.map((w) => w.id),
      ),
  );
  const counts = new Map(old.map((o) => [o.item_ref, o.wrong_count]));
  check(
    await ctx.db.from("pronunciation_mistakes").upsert(
      wrong.map((w) => ({
        user_id: ctx.userId,
        item_ref: w.id,
        step_code: w.step_code,
        unit_no: unitOfCode(w.step_code),
        label: itemLabel(w.body),
        wrong_count: (counts.get(w.id) ?? 0) + 1,
        last_wrong_at: now,
        fixed_at: null,
      })),
      { onConflict: "user_id,item_ref" },
    ),
  );
}

export async function finishPronunciationAttempt(ctx: UserContext, attemptId: string): Promise<PronResult> {
  const [row, c] = await Promise.all([attemptRow(ctx, attemptId), content()]);
  const step = c.byCode.get(row.step_code);
  if (!step) throw new AppError("pronunciation_step_not_found");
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
      await ctx.db
        .from("pronunciation_progress")
        .select("best_percent, tries, passed_at")
        .eq("user_id", ctx.userId)
        .eq("step_code", step.code)
        .maybeSingle(),
    );
    check(
      await ctx.db.from("pronunciation_progress").upsert(
        {
          user_id: ctx.userId,
          step_ref: step.id,
          step_code: step.code,
          best_percent: Math.max(old?.best_percent ?? 0, percent),
          last_percent: percent,
          tries: (old?.tries ?? 0) + 1,
          passed_at: old?.passed_at ?? (passed ? now : null),
          updated_at: now,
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
        ? {
            unitNo: step.unitNo,
            steps: unitSteps.length,
            average: Math.round(unitSteps.reduce((a, s) => a + (best.get(s.code)?.best_percent ?? 0), 0) / unitSteps.length),
          }
        : null,
    hasCards: step.kind === "learn" || step.kind === "review",
  };
}
