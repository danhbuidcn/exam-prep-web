import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Measurement builds (tools/prod-speed.mjs, bundle checks) set NEXT_DIST_DIR so they do not overwrite a running dev server's .next.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  transpilePackages: ["@exam-prep/shared", "@exam-prep/i18n", "@exam-prep/core", "@exam-prep/api"],
  // S4 Speaking answers are uploaded through a server action (2 min of opus ≈ 0.5 MB; Vercel caps bodies at 4.5 MB).
  // Pages already fetched (visited, or prefetched on hover by NavLink) open from the client cache for 30 s.
  // Every write that changes what a page shows must clear it: a server action calls revalidatePath, or the client calls router.refresh.
  async redirects() {
    return [
      { source: "/ielts/plan/road", destination: "/ielts/plan/week", permanent: false },
      { source: "/ielts/plan/map", destination: "/ielts/plan", permanent: false },
    ];
  },
  experimental: { serverActions: { bodySizeLimit: "4mb" }, staleTimes: { dynamic: 30, static: 30 } },
};

export default nextConfig;
