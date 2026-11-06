import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@exam-prep/shared";

let client: SupabaseClient<Database> | undefined;

export function db(): SupabaseClient<Database> {
  if (!client) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("Missing Supabase env vars");
    client = createClient<Database>(url, key, { auth: { persistSession: false } });
  }
  return client;
}
