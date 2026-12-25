import type { NextConfig } from "next"

import { imageHeaders, securityHeaders } from "./src/config/security-headers"
import { locales } from "./src/lib/i18n"

const pageHeaders = [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate, no-transform" }]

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
      { source: `/:locale(${locales.join("|")})/learn/kubernetes/cluster-setup/kind`, headers: pageHeaders },
    ]
  },
}

export default nextConfig
