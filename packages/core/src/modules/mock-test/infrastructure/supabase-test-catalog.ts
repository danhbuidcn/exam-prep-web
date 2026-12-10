import { AppError } from "@exam-prep/shared";
import { contentDb } from "../../../platform/database/content-client";
import type { TestCatalog } from "../domain/mock-test-repository";
import type { TestRef, TestRow, TestSummary } from "../domain/test-content";

const SUMMARY_COLUMNS = "id, version, program, skill, module, series, test_no, title, kind, topics, question_count";

const cache = new Map<string, TestRow>();

export const clearTestCache = () => cache.clear();

export async function ensureContentExists(table: "tests", id: string, version?: number): Promise<void> {
  let query = contentDb().from(table).select("id", { head: true, count: "exact" }).eq("id", id);
  if (version !== undefined) query = query.eq("version", version);
  const { count, error } = await query;
  if (error) throw error;
  if (!count) throw new AppError("content_not_found", { table, id });
}

export const supabaseTestCatalog = (): TestCatalog => ({
  async list(filter) {
    let query = contentDb().from("tests").select(SUMMARY_COLUMNS).eq("program", filter.program).is("archived_at", null);
    if (filter.skill) query = query.eq("skill", filter.skill);
    if (filter.module) query = query.eq("module", filter.module);
    const { data, error } = await query.order("series").order("test_no");
    if (error) throw error;
    return data as unknown as TestSummary[];
  },
  async exists(id) {
    const { count, error } = await contentDb().from("tests").select("id", { head: true, count: "exact" }).eq("id", id);
    if (error) throw error;
    return Boolean(count);
  },
  async byId(id, version) {
    const key = `${id}:${version}`;
    const hit = cache.get(key);
    if (hit) return hit;
    const { data, error } = await contentDb().from("tests").select("*").eq("id", id).eq("version", version).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    cache.set(key, data as TestRow);
    return data as TestRow;
  },
  async latestVersion(id) {
    const { data, error } = await contentDb()
      .from("tests")
      .select("version")
      .eq("id", id)
      .is("archived_at", null)
      .order("version", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data ? (data.version as number) : null;
  },
  async titles(ids) {
    const { data, error } = await contentDb().from("tests").select("id, title").in("id", ids);
    if (error) throw error;
    return new Map((data ?? []).map((row) => [row.id as string, row.title as string]));
  },
  async refs(program) {
    const { data, error } = await contentDb()
      .from("tests")
      .select("id, version, skill, module, series, test_no, title")
      .eq("program", program)
      .is("archived_at", null)
      .order("test_no");
    if (error) throw error;
    return data as TestRef[];
  },
});
