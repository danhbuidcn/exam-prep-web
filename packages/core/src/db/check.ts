// One way to read a Supabase result: return the data, or throw an Error that keeps the driver's fields (code, details).
type DbResult<T> = { data: T | null; error: unknown };

export function check<T>(result: DbResult<T>): T {
  if (result.error) {
    const error = result.error as { message?: string };
    throw error instanceof Error ? error : Object.assign(new Error(error.message ?? "Database error"), error);
  }
  return result.data as T;
}
