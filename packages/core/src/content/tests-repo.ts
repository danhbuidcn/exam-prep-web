import type { TestBody } from "@exam-prep/shared";
import { contentDb } from "./client";

export type TestSummary = {
  id: string;
  version: number;
  program: string;
  skill: string;
  module: string | null;
  series: string | null;
  test_no: number | null;
  title: string;
  kind: string;
  topics: string[];
  question_count: number;
};

export type TestRow = TestSummary & { asset_paths: string[]; body: TestBody };

const SUMMARY_COLUMNS = "id, version, program, skill, module, series, test_no, title, kind, topics, question_count";

/** Latest, non-archived version of every matching test. The body is left out to keep the list small. */
export async function listTests(filter: { program: string; skill?: string; module?: string }): Promise<TestSummary[]> {
  let query = contentDb().from("tests").select(SUMMARY_COLUMNS).eq("program", filter.program).is("archived_at", null);
  if (filter.skill) query = query.eq("skill", filter.skill);
  if (filter.module) query = query.eq("module", filter.module);
  const { data, error } = await query.order("series").order("test_no");
  if (error) throw error;
  return data as unknown as TestSummary[];
}

// A test of a given id + version never changes (fixes are new versions), so it is safe to keep for good.
const cache = new Map<string, TestRow>();

export const clearTestCache = () => cache.clear();

export async function getTestById(id: string, version: number): Promise<TestRow | null> {
  const key = `${id}:${version}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const { data, error } = await contentDb().from("tests").select("*").eq("id", id).eq("version", version).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  cache.set(key, data as TestRow);
  return data as TestRow;
}
