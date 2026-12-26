import type { NextConfig } from "next"

import { imageHeaders, securityHeaders } from "./src/config/security-headers"
import { locales } from "./src/lib/i18n"

const pageHeaders = [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate, no-transform" }]

const movedPages = [
  {
    from: "/learn/kubernetes/scheduling/topology-priority-and-preemption",
    to: "/learn/kubernetes/scheduling/topology-spread-and-disruption-budgets",
  },
]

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
  async redirects() {
    return movedPages.map(({ from, to }) => ({
      source: `/:locale(${locales.join("|")})${from}`,
      destination: `/:locale${to}`,
      permanent: true,
    }))
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/images/:path*", headers: imageHeaders },
      { source: `/:locale(${locales.join("|")})/:path*`, headers: pageHeaders },
    ]
  },
}

export default nextConfig
