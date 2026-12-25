"use client"

import { createStoredValue } from "@/lib/stored-value"

export type ProgressMap = Readonly<Record<string, number>>

const EMPTY: ProgressMap = Object.freeze({})

export function parseProgress(raw: string | null): ProgressMap {
  if (!raw) return EMPTY
  try {
    const data: unknown = JSON.parse(raw)
    if (typeof data !== "object" || data === null || Array.isArray(data)) return EMPTY
    return Object.fromEntries(
      Object.entries(data).filter((entry): entry is [string, number] => typeof entry[1] === "number"),
    )
  } catch {
    return EMPTY
  }
}

export function summarizeProgress<T extends { id: string }>(lessons: T[], progress: ProgressMap) {
  const done = lessons.filter((lesson) => progress[lesson.id]).length
  return {
    done,
    next: lessons.find((lesson) => !progress[lesson.id]),
    percent: lessons.length === 0 ? 0 : Math.floor((done / lessons.length) * 100),
  }
}

const store = createStoredValue("progress:v1", parseProgress, EMPTY)

export const useProgress = store.useValue

export function setLessonCompleted(lessonId: string, completed: boolean) {
  const next: Record<string, number> = { ...store.read() }
  if (completed) next[lessonId] = Date.now()
  else delete next[lessonId]
  store.write(next)
}

export function resetProgress(prefix: string) {
  store.write(Object.fromEntries(Object.entries(store.read()).filter(([id]) => !id.startsWith(prefix))))
}
