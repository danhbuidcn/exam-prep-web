import { AppError } from "@exam-prep/shared";
import type { SpeakingPorts } from "./speaking-ports";

const RECENT_SPINS = 5;
const HISTORY_SIZE = 50;

export async function spinImpromptu(ports: SpeakingPorts, input: { part: number; category?: string | null }) {
  const { speaking } = await ports.prompts.load();
  const pool = speaking.filter((p) => p.impromptu && p.part === input.part && (!input.category || p.category === input.category));
  if (!pool.length) throw new AppError("no_topic_for_filter");
  const recent = await ports.speaking.recentImpromptuPrompts(RECENT_SPINS);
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

export async function startImpromptu(ports: SpeakingPorts, promptId: string): Promise<{ attemptId: string }> {
  const { speaking } = await ports.prompts.load();
  const prompt = speaking.find((x) => x.id === promptId && x.impromptu);
  if (!prompt) throw new AppError("prompt_not_found");
  const attemptId = await ports.speaking.createAttempt(ports.userId, {
    kind: "impromptu",
    prompt_ref: prompt.id,
    topic: prompt.cue_card?.title ?? prompt.topic,
    parts: [prompt.part],
  });
  return { attemptId };
}

export async function impromptuHistory(ports: SpeakingPorts) {
  const rows = await ports.speaking.impromptuHistory(HISTORY_SIZE);
  return rows.map((r) => ({
    id: r.id,
    createdAt: r.created_at,
    part: r.parts[0],
    topic: r.topic,
    status: r.status,
    band: r.feedback?.[0] ? Number(r.feedback[0].overall) : null,
  }));
}
