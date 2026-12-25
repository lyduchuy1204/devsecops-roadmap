"use client"

import { format } from "@/lib/format"
import { useProgress } from "@/lib/progress"

type Props = {
  lessonIds: string[]
  label: string
}

export function LessonsDone({ lessonIds, label }: Props) {
  const progress = useProgress()
  const done = lessonIds.filter((id) => progress[id]).length
  return <span className="text-xs font-semibold text-muted">{format(label, { done, total: lessonIds.length })}</span>
}
