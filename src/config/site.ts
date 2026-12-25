const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL
const fallbackUrl = vercelDomain ? `https://${vercelDomain}` : "http://localhost:3000"

export const siteConfig = {
  name: "DevSecOps Roadmap",
  shortName: "DSO Roadmap",
  url: process.env.NEXT_PUBLIC_SITE_URL || fallbackUrl,
  repoUrl: "https://github.com/lyduchuy1204/devsecops-roadmap",
  repoBranch: "main",
} as const

export function editUrl(contentPath: string): string {
  return `${siteConfig.repoUrl}/edit/${siteConfig.repoBranch}/${contentPath}`
}
