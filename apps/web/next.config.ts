import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

const slicesOf = (layer: string) => readdirSync(join(__dirname, "src", layer)).map((slice) => `@/${layer}/${slice}`);
const SLICE_PUBLIC_APIS = [...slicesOf("shared"), ...slicesOf("features"), ...slicesOf("entities")];

const nextConfig: NextConfig = {
  // Measurement builds (tools/prod-speed.mjs, bundle checks) set NEXT_DIST_DIR so they do not overwrite a running dev server's .next.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  transpilePackages: ["@exam-prep/shared", "@exam-prep/i18n", "@exam-prep/core", "@exam-prep/api"],
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/ielts/plan/road", destination: "/ielts/plan/week", permanent: false },
      { source: "/ielts/plan/map", destination: "/ielts/plan", permanent: false },
    ];
  },
  // S4 Speaking answers are uploaded through a server action (2 min of opus ≈ 0.5 MB; Vercel caps bodies at 4.5 MB).
  // Pages already fetched (visited, or prefetched on hover by NavLink) open from the client cache for 30 s.
  // Every write that changes what a page shows must clear it: a server action calls revalidatePath, or the client calls router.refresh.
  // Client bundles get the browser build of @exam-prep/i18n: vi text only, en loads as its own chunk (LocaleGate).
  webpack(config, { isServer }) {
    if (!isServer) config.resolve.alias["@exam-prep/i18n$"] = join(__dirname, "../../packages/i18n/src/client.ts");
    return config;
  },
  experimental: {
    optimizePackageImports: SLICE_PUBLIC_APIS,
    serverActions: { bodySizeLimit: "4mb" },
    staleTimes: { dynamic: 30, static: 30 },
  },
};

export default nextConfig;
