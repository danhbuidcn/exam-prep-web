import { NotFoundError } from "../errors";
import { contentDb } from "./client";

const TABLES = ["tests"] as const;
export type ContentTable = (typeof TABLES)[number];

/** Personal tables point to Content by id (no foreign key across projects), so check the id before saving. */
export async function ensureContentExists(table: ContentTable, id: string, version?: number): Promise<void> {
  let query = contentDb().from(table).select("id", { head: true, count: "exact" }).eq("id", id);
  if (version !== undefined) query = query.eq("version", version);
  const { count, error } = await query;
  if (error) throw error;
  if (!count) throw new NotFoundError(`Content not found: ${table} ${id}`);
}
