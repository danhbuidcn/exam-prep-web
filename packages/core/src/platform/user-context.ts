import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@exam-prep/shared";

export type UserContext = { db: SupabaseClient<Database>; userId: string };
