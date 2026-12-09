import { config } from "@/lib/config";
import { createApiClient } from "@/lib/apiClient";
import { supabase } from "@/lib/supabase";

let unauthorizedHandler: (() => void) | undefined;
/** The auth provider registers what to do on a 401 (sign out). */
export const setUnauthorizedHandler = (fn: (() => void) | undefined) => {
  unauthorizedHandler = fn;
};

export const api = createApiClient({
  baseUrl: config.apiUrl,
  getToken: async () => (await supabase.auth.getSession()).data.session?.access_token ?? null,
  onUnauthorized: () => unauthorizedHandler?.(),
});
