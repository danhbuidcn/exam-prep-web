"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import type { DayDoneResult, MapDay, MilestoneView, RoadDoneResult, RoadMapData, RoadStep } from "@exam-prep/core";
import { callApi } from "@/lib/api";
import { isDayNode, isRoadNode } from "./road-node";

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

/** Steps of another road unit (`13`, or `m1r1` for a retry unit; the road shows one unit at a time). */
export async function loadRoadUnitAction(key: string): Promise<RoadStep[] | null> {
  if (!/^(\d{1,2}|m[1-4]r\d{1,2})$/.test(key)) return null;
  try {
    return (await callApi<{ key: string; steps: RoadStep[] }>("GET", `/ielts/road/units/${key}`)).steps;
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

/** "Chấm mốc": grades the 3 conditions once the exam-mode test is done. */
export async function runMilestoneCheckAction(m: number): Promise<{ ok: true; view: MilestoneView; road: RoadDoneResult } | { ok: false }> {
  if (!Number.isInteger(m) || m < 1 || m > 4) return { ok: false };
  try {
    const result = await callApi<{ view: MilestoneView; road: RoadDoneResult }>("POST", `/ielts/road/milestones/${m}/check`);
    revalidatePath("/ielts/plan");
    return { ok: true, ...result };
  } catch (e) {
    unstable_rethrow(e);
    return { ok: false };
  }
}

/** Q11: the result screen of a take screen opened from "Hôm nay" reports the day item finished. */
export async function markDayDoneAction(node: string): Promise<{ ok: true; result: DayDoneResult } | { ok: false }> {
  if (!isDayNode(node)) return { ok: false };
  try {
    const result = await callApi<DayDoneResult>("POST", `/ielts/road/items/${node}/done`);
    revalidatePath("/ielts/plan");
    revalidatePath("/ielts/plan/today");
    return { ok: true, result };
  } catch (e) {
    unstable_rethrow(e);
    return { ok: false };
  }
}

/** Q20b: the days of another unit of the map (the map draws one unit at a time). */
export async function loadRoadMapUnitAction(unit: number): Promise<MapDay[] | null> {
  if (!Number.isInteger(unit) || unit < 1 || unit > 36) return null;
  try {
    return (await callApi<RoadMapData>("GET", `/ielts/road/map?unit=${unit}`)).days;
  } catch (e) {
    unstable_rethrow(e);
    return null;
  }
}
