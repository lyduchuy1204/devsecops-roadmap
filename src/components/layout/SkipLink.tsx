"use client"

import { useIsLessonPage } from "@/lib/use-is-lesson-page"

type Props = {
  label: string
}

export function SkipLink({ label }: Props) {
  const isLessonPage = useIsLessonPage()

  return (
    <a
      href={isLessonPage ? "#lesson" : "#content"}
      className="sr-only z-50 rounded-lg bg-primary text-sm font-semibold text-primary-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-2.5"
    >
      {label}
    </a>
  )
}
