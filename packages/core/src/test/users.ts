import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@exam-prep/shared";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export const hasSupabase = Boolean(url && anon && service);

export const admin = () => createClient<Database>(url, service, { auth: { persistSession: false } });

export type TestUser = {
  id: string;
  email: string;
  /** Signed in with the anon key, so RLS applies like in the app. */
  client: SupabaseClient<Database>;
  remove(): Promise<void>;
};

/** Creates a throwaway user (own profile via the signup trigger); `remove()` cascades all its rows. */
export async function createTestUser(): Promise<TestUser> {
  const email = `test-${randomUUID()}@example.com`;
  const password = "test-password-123";
  const { data, error } = await admin().auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw error;
  const client = createClient<Database>(url, anon, { auth: { persistSession: false } });
  const { error: signInError } = await client.auth.signInWithPassword({ email, password });
  if (signInError) throw signInError;
  return {
    id: data.user.id,
    email,
    client,
    remove: async () => {
      await admin().auth.admin.deleteUser(data.user.id);
    },
  };
}
