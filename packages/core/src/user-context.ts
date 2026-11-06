import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@exam-prep/shared";

/** A Supabase client acting as one signed-in user (RLS applies) plus that user's id. */
export type UserContext = { db: SupabaseClient<Database>; userId: string };
