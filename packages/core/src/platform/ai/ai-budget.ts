import { getStore } from "./ai-job-store";

function dailyLimit(): number {
  const n = Number(process.env.AI_DAILY_LIMIT);
  return process.env.AI_DAILY_LIMIT && Number.isFinite(n) ? n : 80;
}

export async function quotaStatus(day: string, userId: string): Promise<"ok" | "global" | "user"> {
  const store = getStore();
  if ((await store.getUsage(day)) >= dailyLimit()) return "global";
  const { used, limit } = await store.getUserQuota(userId, day);
  return used >= limit ? "user" : "ok";
}

export async function canCall(day: string, userId: string): Promise<boolean> {
  return (await quotaStatus(day, userId)) === "ok";
}

export async function countCall(day: string, model: string): Promise<void> {
  await getStore().addUsage(day, model);
}
