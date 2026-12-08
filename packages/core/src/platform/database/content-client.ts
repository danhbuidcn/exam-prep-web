import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { db } from "./supabase-admin";


const url = () => process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = () => process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const hasContentDb = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY,
);

let reader: SupabaseClient | undefined;

export function contentDb(): SupabaseClient {
  if (!reader) {
    if (!url() || !anonKey()) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY");
    reader = createClient(url()!, anonKey()!, { auth: { persistSession: false } });
  }
  return reader;
}

export function adminContentDb(): SupabaseClient {
  return db() as unknown as SupabaseClient;
}
