import type { NextConfig } from "next"

import { imageHeaders, securityHeaders } from "./src/config/security-headers"

const nextConfig: NextConfig = {
  agentRules: false,
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    agentUpgrade: false,
  },
  outputFileTracingIncludes: {
    "/*": ["./content/**/*"],
  },
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/images/:path*", headers: imageHeaders },
    ]
  },
}

export default nextConfig
