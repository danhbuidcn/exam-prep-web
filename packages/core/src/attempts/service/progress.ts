import type { AttemptAnswers } from "@exam-prep/shared";
import { contentDb } from "../../content/client";
import type { UserContext } from "../../user-context";
import { AttemptRow } from "./attempt";

export type TestProgress = {
  openAttempt: { id: string; mode: string; answered: number; parts: number[] } | null;
  practicedParts: number[];
  submittedCount: number;
};

/** For each test: the unfinished attempt (if any) and which parts the user already practised. */
export async function readTestProgress({ db }: UserContext, testIds: string[]): Promise<Record<string, TestProgress>> {
  const out: Record<string, TestProgress> = Object.fromEntries(testIds.map((id) => [id, { openAttempt: null, practicedParts: [], submittedCount: 0 }]));
  if (!testIds.length) return out;
  const { data, error } = await db.from("attempts").select("id, test_ref, mode, status, parts, answers").in("test_ref", testIds);
  if (error) throw error;
  for (const row of data ?? []) {
    const entry = out[row.test_ref!];
    if (!entry) continue;
    if (row.status === "in_progress") {
      const answered = Object.values((row.answers ?? {}) as AttemptAnswers).filter((a) => (Array.isArray(a.value) ? a.value.length : (a.value ?? "").trim())).length;
      entry.openAttempt = { id: row.id, mode: row.mode, answered, parts: row.parts };
    } else {
      entry.submittedCount += 1;
      for (const part of row.parts) if (!entry.practicedParts.includes(part)) entry.practicedParts.push(part);
    }
  }
  return out;
}

export type HistoryItem = Pick<AttemptRow, "id" | "test_ref" | "mode" | "skill" | "parts" | "submitted_at" | "elapsed_seconds" | "raw_score" | "max_score" | "band" | "band_is_floor" | "band_pending"> & { title: string | null };

/** Submitted attempts, newest first, with the test title. */
export async function readHistory({ db }: UserContext, limit = 100): Promise<HistoryItem[]> {
  const { data, error } = await db
    .from("attempts")
    .select("id, test_ref, mode, skill, parts, submitted_at, elapsed_seconds, raw_score, max_score, band, band_is_floor, band_pending")
    .eq("status", "submitted")
    .order("submitted_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  const refs = [...new Set((data ?? []).map((r) => r.test_ref).filter(Boolean))] as string[];
  const titles = new Map<string, string>();
  if (refs.length) {
    const { data: rows, error: e2 } = await contentDb().from("tests").select("id, title").in("id", refs);
    if (e2) throw e2;
    for (const r of rows ?? []) titles.set(r.id as string, r.title as string);
  }
  return (data ?? []).map((r) => ({ ...(r as unknown as Omit<HistoryItem, "title">), title: titles.get(r.test_ref ?? "") ?? null }));
}
