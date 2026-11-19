"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import type { RoadDoneResult, RoadStep } from "@exam-prep/core";
import { callApi } from "@/lib/api";
import { isRoadNode } from "./road-node";

/** The result screen of a take screen opened from the road reports the item finished. */
export async function markRoadDoneAction(node: string): Promise<{ ok: true; result: RoadDoneResult } | { ok: false }> {
  if (!isRoadNode(node)) return { ok: false };
  try {
    const result = await callApi<RoadDoneResult>("POST", `/ielts/road/items/${node}/done`);
    revalidatePath("/ielts/plan");
    return { ok: true, result };
  } catch (e) {
    unstable_rethrow(e);
    return { ok: false };
  }
}

/** Steps of another unit (the road shows one unit at a time). */
export async function loadRoadUnitAction(index: number): Promise<RoadStep[] | null> {
  if (!Number.isInteger(index) || index < 1 || index > 46) return null;
  try {
    return (await callApi<{ index: number; steps: RoadStep[] }>("GET", `/ielts/road/units/${index}`)).steps;
  } catch (e) {
    unstable_rethrow(e);
    return null;
  }
}

export async function skipDiagnosticAction(): Promise<boolean> {
  try {
    await callApi("POST", "/ielts/road/skip-diagnostic");
    revalidatePath("/ielts/plan");
    return true;
  } catch (e) {
    unstable_rethrow(e);
    return false;
  }
}
