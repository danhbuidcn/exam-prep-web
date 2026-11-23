import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { db } from "../db/admin";

// Content tables (tests, words, grammar, ...) live in the same Supabase project as user data.
// They are read-only for the app: RLS gives anon/authenticated `select` and no write policy.

const url = () => process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = () => process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** True when the Supabase project is configured (integration tests skip when it is not). */
export const hasContentDb = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY,
);

let reader: SupabaseClient | undefined;

/** Read-only client for content tables (anon key; RLS allows select only). */
export function contentDb(): SupabaseClient {
  if (!reader) {
    if (!url() || !anonKey()) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY");
    reader = createClient(url()!, anonKey()!, { auth: { persistSession: false } });
  }
  return reader;
}

/** Write access to content tables (service role). Only seed scripts and tests use it. */
export function adminContentDb(): SupabaseClient {
  return db() as unknown as SupabaseClient;
}
