import { AppError } from "@exam-prep/shared";
import type { UserContext } from "../../../platform/user-context";
import { check } from "../jobs-state";
import { promptCatalog } from "../prompts-repo";
import { ATTEMPT_COLS, AttemptRow } from "./repo";

export async function spinImpromptu(ctx: UserContext, input: { part: number; category?: string | null }) {
  const { speaking } = await promptCatalog();
  const pool = speaking.filter((p) => p.impromptu && p.part === input.part && (!input.category || p.category === input.category));
  if (!pool.length) throw new AppError("no_topic_for_filter");
  const recent = check<{ prompt_ref: string | null }[]>(
    await ctx.db.from("speaking_attempts").select("prompt_ref").eq("kind", "impromptu").order("created_at", { ascending: false }).limit(5),
  ).map((r) => r.prompt_ref);
  const fresh = pool.filter((p) => !recent.includes(p.id));
  const list = fresh.length ? fresh : pool;
  const pick = list[Math.floor(Math.random() * list.length)];
  return {
    id: pick.id,
    part: pick.part,
    topic: pick.topic,
    category: pick.category,
    title: pick.cue_card?.title ?? pick.topic ?? "",
    questions: pick.questions.map((q) => q.text),
    cue: pick.cue_card,
  };
}

export async function startImpromptu(ctx: UserContext, promptId: string): Promise<{ attemptId: string }> {
  const { speaking } = await promptCatalog();
  const p = speaking.find((x) => x.id === promptId && x.impromptu);
  if (!p) throw new AppError("prompt_not_found");
  const row = check<{ id: string }>(
    await ctx.db
      .from("speaking_attempts")
      .insert({ user_id: ctx.userId, kind: "impromptu", prompt_ref: p.id, topic: p.cue_card?.title ?? p.topic, parts: [p.part] })
      .select("id")
      .single(),
  );
  return { attemptId: row.id };
}

export async function impromptuHistory(ctx: UserContext) {
  const rows = check<(AttemptRow & { feedback: { overall: number }[] })[]>(
    (await ctx.db
      .from("speaking_attempts")
      .select(`${ATTEMPT_COLS}, feedback(overall)`)
      .eq("kind", "impromptu")
      .order("created_at", { ascending: false })
      .limit(50)) as never,
  );
  return rows.map((r) => ({
    id: r.id,
    createdAt: r.created_at,
    part: r.parts[0],
    topic: r.topic,
    status: r.status,
    band: r.feedback?.[0] ? Number(r.feedback[0].overall) : null,
  }));
}
