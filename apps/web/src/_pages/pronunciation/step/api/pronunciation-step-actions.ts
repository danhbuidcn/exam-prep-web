"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import type { PronAnswer, PronCheck, PronKey, PronLearnerItem, PronResult, PronSayCheck } from "@exam-prep/core";
import { callApi, callApiForm } from "@/shared/server";

const STEP = /^s[0-7]-([1-9]|10)$/;
const UUID = /^[0-9a-f-]{36}$/i;

export type Outcome<T> = { ok: true; value: T } | { ok: false };

async function attempt<T>(run: () => Promise<T>): Promise<Outcome<T>> {
  try {
    return { ok: true, value: await run() };
  } catch (e) {
    unstable_rethrow(e);
    return { ok: false };
  }
}

export async function startPronAction(code: string): Promise<Outcome<{ id: string; items: PronLearnerItem[]; keys: PronKey[] }>> {
  if (!STEP.test(code)) return { ok: false };
  return attempt(() => callApi("POST", `/ielts/pronunciation/steps/${code}/attempts`));
}

export async function answerPronAction(id: string, index: number, value: PronAnswer): Promise<Outcome<PronCheck>> {
  if (!UUID.test(id)) return { ok: false };
  return attempt(() => callApi("POST", `/ielts/pronunciation/attempts/${id}/answer`, { index, value }));
}

export async function sayPronAction(id: string, form: FormData): Promise<Outcome<PronSayCheck>> {
  if (!UUID.test(id)) return { ok: false };
  return attempt(() => callApiForm(`/ielts/pronunciation/attempts/${id}/say`, form));
}

export async function finishPronAction(id: string): Promise<Outcome<PronResult>> {
  if (!UUID.test(id)) return { ok: false };
  const out = await attempt(() => callApi<PronResult>("POST", `/ielts/pronunciation/attempts/${id}/finish`));
  if (out.ok) revalidatePath("/ielts/pronunciation");
  return out;
}
