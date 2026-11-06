import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@exam-prep/shared", "@exam-prep/core", "@exam-prep/api"],
};

export default nextConfig;
