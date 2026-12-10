import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@exam-prep/shared";

export type DbClient = SupabaseClient<Database>;
export type UserContext = { db: DbClient; userId: string };
