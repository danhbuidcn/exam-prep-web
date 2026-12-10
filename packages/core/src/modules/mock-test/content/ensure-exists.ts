import { AppError } from "@exam-prep/shared";
import { contentDb } from "../../../platform/database/content-client";

export type ContentTable = "tests";

export async function ensureContentExists(table: ContentTable, id: string, version?: number): Promise<void> {
  let query = contentDb().from(table).select("id", { head: true, count: "exact" }).eq("id", id);
  if (version !== undefined) query = query.eq("version", version);
  const { count, error } = await query;
  if (error) throw error;
  if (!count) throw new AppError("content_not_found", { table, id });
}
