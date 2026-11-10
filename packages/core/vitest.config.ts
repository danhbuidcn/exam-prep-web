import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";
import path from "node:path";

// Supabase keys for the integration tests live in apps/web/.env.local.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, path.resolve(__dirname, "../../apps/web"), "");
  return {
    test: {
      environment: "node",
      include: ["src/**/*.test.ts"],
      env: {
        NEXT_PUBLIC_SUPABASE_URL: env.NEXT_PUBLIC_SUPABASE_URL ?? "",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
        SUPABASE_SERVICE_ROLE_KEY: env.SUPABASE_SERVICE_ROLE_KEY ?? "",
        CONTENT_SUPABASE_URL: env.CONTENT_SUPABASE_URL ?? "",
        CONTENT_SUPABASE_ANON_KEY: env.CONTENT_SUPABASE_ANON_KEY ?? "",
        CONTENT_SUPABASE_SERVICE_ROLE_KEY: env.CONTENT_SUPABASE_SERVICE_ROLE_KEY ?? "",
      },
    },
  };
});
