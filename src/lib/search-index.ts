import "server-only"

import { getLessonSource, getTracks, lessonPath } from "@/lib/content"
import type { Locale } from "@/lib/i18n"
import { extractSections } from "@/lib/toc"

export type SearchDocument = {
  id: string
  url: string
  title: string
  heading: string
  group: string
  text: string
}

const MAX_TEXT_LENGTH = 700

export function buildSearchIndex(locale: Locale): SearchDocument[] {
  const documents: SearchDocument[] = []

  for (const track of getTracks()) {
    for (const courseModule of track.modules) {
      for (const lesson of courseModule.lessons) {
        const url = `/${locale}${lessonPath(lesson)}`
        const group = `${track.title[locale]} · ${courseModule.title[locale]}`
        const sections = extractSections(getLessonSource(lesson, locale))

        documents.push({
          id: lesson.id,
          url,
          title: lesson.title[locale],
          heading: "",
          group,
          text: `${lesson.description[locale]} ${sections.find((section) => !section.heading)?.text ?? ""}`.slice(
            0,
            MAX_TEXT_LENGTH,
          ),
        })

        for (const section of sections) {
          if (!section.heading) continue
          documents.push({
            id: `${lesson.id}#${section.id}`,
            url: `${url}#${section.id}`,
            title: lesson.title[locale],
            heading: section.heading,
            group,
            text: section.text.slice(0, MAX_TEXT_LENGTH),
          })
        }
      }
    }
  }
  return documents
}
