"use client"

import { useSelectedLayoutSegments } from "next/navigation"

const LESSON_GROUP = "(lessons)"

export function useIsLessonPage(): boolean {
  return useSelectedLayoutSegments().includes(LESSON_GROUP)
}
