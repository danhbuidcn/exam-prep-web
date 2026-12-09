import { createClient } from "@supabase/supabase-js";

import { config } from "@/lib/config";
import { secureStorage } from "@/lib/secureStorage";

/** Used only for sign-in, sign-up, password reset and the session; all data goes through /api/v1. */
export const supabase = createClient(config.supabaseUrl || "http://localhost", config.supabaseAnonKey || "missing", {
  auth: { storage: secureStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});
