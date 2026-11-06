import "server-only";
import { awardXp as awardXpFor, getProgressSummary as getProgressSummaryFor } from "@exam-prep/core";
import { requireUser, userDb } from "@/lib/db/session";

async function userContext() {
  const [{ id }, db] = await Promise.all([requireUser(), userDb()]);
  return { db, userId: id };
}

export async function getProgressSummary() {
  return getProgressSummaryFor(await userContext());
}

export async function awardXp(...args: Parameters<typeof awardXpFor> extends [unknown, ...infer R] ? R : never) {
  return awardXpFor(await userContext(), ...args);
}
