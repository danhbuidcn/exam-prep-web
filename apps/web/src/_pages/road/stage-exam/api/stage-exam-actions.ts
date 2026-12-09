"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import type { UnitExam, UnitExamResult } from "@exam-prep/core";
import { callApi } from "@/shared/server";

export async function startExamAction(unit: number): Promise<{ ok: true; exam: UnitExam } | { ok: false }> {
  if (!Number.isInteger(unit) || unit < 1 || unit > 36) return { ok: false };
  try {
    return { ok: true, exam: await callApi<UnitExam>("POST", "/ielts/road/exam", { unit }) };
  } catch (e) {
    unstable_rethrow(e);
    return { ok: false };
  }
}

export async function finishExamAction(
  id: string,
  picks: (number | null)[],
): Promise<{ ok: true; result: UnitExamResult } | { ok: false }> {
  try {
    const result = await callApi<UnitExamResult>("POST", `/ielts/road/exam/${id}/finish`, { picks });
    revalidatePath("/ielts/plan");
    revalidatePath("/ielts/plan/today");
    return { ok: true, result };
  } catch (e) {
    unstable_rethrow(e);
    return { ok: false };
  }
}
