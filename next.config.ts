import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    // Next's TypeScript CLI subprocess returns empty stdout in this environment.
    // Use the installed TypeScript 5.9 compiler API so production builds can
    // complete their normal type check.
    useTypeScriptCli: false,
    webpackBuildWorker: false,
  },
};

export default nextConfig;
