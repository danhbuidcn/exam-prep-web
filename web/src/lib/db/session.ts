import "server-only";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Database } from "./types";

/** Cookie-based client with the anon key: RLS applies as the signed-in user. */
export async function userDb(): Promise<SupabaseClient<Database>> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Missing Supabase env vars");
  const store = await cookies();
  return createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // Called from a Server Component: the middleware refreshes the session cookies instead.
        }
      },
    },
  });
}

export async function requireUser(): Promise<{ id: string; email: string }> {
  const { data } = await (await userDb()).auth.getUser();
  if (!data.user) redirect("/login");
  return { id: data.user.id, email: data.user.email ?? "" };
}
