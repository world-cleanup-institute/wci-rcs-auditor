import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // WebLLM is a browser-only library loaded in a web worker and via dynamic
  // import on the client, so no special server/bundler config is required.
  // Turbopack (the Next.js 16 default) resolves its browser entry points fine.
};

export default nextConfig;
