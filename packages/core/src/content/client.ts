import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = () => process.env.CONTENT_SUPABASE_URL;
const anonKey = () => process.env.CONTENT_SUPABASE_ANON_KEY;
const serviceKey = () => process.env.CONTENT_SUPABASE_SERVICE_ROLE_KEY;

/** True when the Content project is configured (integration tests skip when it is not). */
export const hasContentDb = Boolean(
  process.env.CONTENT_SUPABASE_URL && process.env.CONTENT_SUPABASE_ANON_KEY && process.env.CONTENT_SUPABASE_SERVICE_ROLE_KEY,
);

let reader: SupabaseClient | undefined;
let writer: SupabaseClient | undefined;

/** Read-only client for the Content project (anon key; RLS allows select only). */
export function contentDb(): SupabaseClient {
  if (!reader) {
    if (!url() || !anonKey()) throw new Error("Missing CONTENT_SUPABASE_URL / CONTENT_SUPABASE_ANON_KEY");
    reader = createClient(url()!, anonKey()!, { auth: { persistSession: false } });
  }
  return reader;
}

/** Write access to Content. Only the seed script and tests use it; never deploy this key to Vercel. */
export function adminContentDb(): SupabaseClient {
  if (!writer) {
    if (!url() || !serviceKey()) throw new Error("Missing CONTENT_SUPABASE_URL / CONTENT_SUPABASE_SERVICE_ROLE_KEY");
    writer = createClient(url()!, serviceKey()!, { auth: { persistSession: false } });
  }
  return writer;
}
