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
