import type { MetadataRoute } from "next"

import { siteConfig } from "@/config/site"
import { getExams, getMockExams, getTracks, lessonPath, mockExamPath } from "@/lib/content"
import { defaultLocale, locales, type Locale } from "@/lib/i18n"

function pageUrl(locale: Locale, path: string): string {
  return `${siteConfig.url}/${locale}${path}`
}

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
    ...getExams().flatMap((exam) => [`/exams/${exam.id}`, ...getMockExams(exam).map(mockExamPath)]),
  ]

  return paths.flatMap((path) => {
    const languages = {
      ...Object.fromEntries(locales.map((locale) => [locale, pageUrl(locale, path)])),
      "x-default": pageUrl(defaultLocale, path),
    }
    return locales.map((locale) => ({ url: pageUrl(locale, path), alternates: { languages } }))
  })
}
