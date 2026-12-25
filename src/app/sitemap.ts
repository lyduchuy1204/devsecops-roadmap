import type { MetadataRoute } from "next"

import { siteConfig } from "@/config/site"
import { getExams, getTracks, lessonPath } from "@/lib/content"
import { locales } from "@/lib/i18n"

export default function sitemap(): MetadataRoute.Sitemap {
  const tracks = getTracks()
  const paths = [
    "",
    "/roadmap",
    "/exams",
    "/practice",
    "/contribute",
    ...tracks.map((track) => `/learn/${track.id}`),
    ...tracks.flatMap((track) => track.lessons.map((lesson) => lessonPath(lesson))),
    ...getExams().map((exam) => `/exams/${exam.id}`),
  ]

  return paths.map((path) => ({
    url: `${siteConfig.url}/en${path}`,
    alternates: {
      languages: Object.fromEntries(locales.map((locale) => [locale, `${siteConfig.url}/${locale}${path}`])),
    },
  }))
}
