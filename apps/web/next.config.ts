import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@exam-prep/shared", "@exam-prep/core", "@exam-prep/api"],
  // S4 Speaking answers are uploaded through a server action (2 min of opus ≈ 0.5 MB; Vercel caps bodies at 4.5 MB).
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
};

export default nextConfig;
