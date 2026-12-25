import "server-only"

import { getLessonSource, getTracks, lessonPath, type Lesson } from "@/lib/content"
import type { Locale } from "@/lib/i18n"
import { splitTerms } from "@/lib/search-text"
import { extractSections } from "@/lib/toc"

export type SearchDocument = {
  id: string
  url: string
  title: string
  heading: string
  module: string
  snippet: string
  words: string
}

const SNIPPET_LENGTH = 160

function shorten(text: string): string {
  if (text.length <= SNIPPET_LENGTH) return text
  return text.slice(0, text.lastIndexOf(" ", SNIPPET_LENGTH))
}

function wordsOutside(snippet: string, text: string): string {
  const shown = new Set(splitTerms(snippet))
  return [...new Set(splitTerms(text))]
    .filter((term) => !shown.has(term))
    .sort()
    .join(" ")
}

function describe(text: string): Pick<SearchDocument, "snippet" | "words"> {
  const snippet = shorten(text.replace(/\s*\|\s*/g, " "))
  return { snippet, words: wordsOutside(snippet, text) }
}

function buildLessonDocuments(lesson: Lesson, moduleTitle: string, locale: Locale): SearchDocument[] {
  const url = `/${locale}${lessonPath(lesson)}`
  const title = lesson.title[locale]
  const description = lesson.description[locale]
  const sections = extractSections(getLessonSource(lesson, locale))
  const introduction = sections.find((section) => !section.heading)?.text ?? ""

  return [
    {
      id: lesson.id,
      url,
      title,
      heading: "",
      module: moduleTitle,
      ...describe(`${description} ${introduction}`),
    },
    ...sections
      .filter((section) => section.heading)
      .map((section) => ({
        id: `${lesson.id}#${section.id}`,
        url: `${url}#${section.id}`,
        title,
        heading: section.heading,
        module: moduleTitle,
        ...describe(section.text),
      })),
  ]
}

export function buildSearchIndex(locale: Locale): SearchDocument[] {
  return getTracks().flatMap((track) =>
    track.modules.flatMap((courseModule) =>
      courseModule.lessons.flatMap((lesson) => buildLessonDocuments(lesson, courseModule.title[locale], locale)),
    ),
  )
}
