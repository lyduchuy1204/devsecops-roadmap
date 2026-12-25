import clsx from "clsx"
import { ChevronDown } from "lucide-react"
import Link from "next/link"

import { LessonCheck } from "@/components/lesson/Progress"
import { lessonPath, type Track } from "@/lib/content"
import type { Locale } from "@/lib/i18n"

type Props = {
  track: Track
  locale: Locale
  activeLessonId: string
}

export function CourseSidebar({ track, locale, activeLessonId }: Props) {
  return (
    <nav aria-label={track.title[locale]} className="space-y-1.5">
      <Link href={`/${locale}/learn/${track.id}`} className="mb-3 block px-2 text-sm font-bold hover:underline">
        {track.title[locale]}
      </Link>

      {track.modules.map((courseModule) => {
        const open = courseModule.lessons.some((lesson) => lesson.id === activeLessonId)
        return (
          <details key={courseModule.slug} open={open} className="group">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-bold hover:bg-bg-soft [&::-webkit-details-marker]:hidden">
              <span className="w-5 shrink-0 font-mono text-xs text-muted">
                {String(courseModule.number).padStart(2, "0")}
              </span>
              <span className="flex-1">{courseModule.title[locale]}</span>
              <ChevronDown className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
            </summary>
            <ul className="mt-1 mb-2 ml-[1.1rem] space-y-0.5 border-l border-border pl-2">
              {courseModule.lessons.map((lesson) => {
                const active = lesson.id === activeLessonId
                return (
                  <li key={lesson.id}>
                    <Link
                      href={`/${locale}${lessonPath(lesson)}`}
                      aria-current={active ? "page" : undefined}
                      className={clsx(
                        "flex items-start gap-2 rounded-lg px-2 py-1.5 text-sm leading-5 transition-colors",
                        active ? "bg-primary-soft font-semibold text-fg" : "text-muted hover:bg-bg-soft hover:text-fg",
                      )}
                    >
                      <LessonCheck lessonId={lesson.id} className="mt-0.5" />
                      <span className="flex-1">{lesson.title[locale]}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </details>
        )
      })}
    </nav>
  )
}
