"use client"

import { useSyncExternalStore } from "react"

export type ProgressMap = Readonly<Record<string, number>>

const STORAGE_KEY = "progress:v1"
const EMPTY: ProgressMap = Object.freeze({})
const listeners = new Set<() => void>()

let cachedRaw: string | null = null
let cachedValue: ProgressMap = EMPTY
let storageBlocked = false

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

function readStorage(): ProgressMap {
  if (storageBlocked) return cachedValue
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw !== cachedRaw) {
      cachedRaw = raw
      cachedValue = parseProgress(raw)
    }
  } catch {
    storageBlocked = true
  }
  return cachedValue
}

function writeStorage(value: ProgressMap) {
  cachedValue = value
  try {
    const raw = JSON.stringify(value)
    window.localStorage.setItem(STORAGE_KEY, raw)
    cachedRaw = raw
  } catch {
    storageBlocked = true
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener("storage", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}

export function setLessonCompleted(lessonId: string, completed: boolean) {
  const next: Record<string, number> = { ...readStorage() }
  if (completed) next[lessonId] = Date.now()
  else delete next[lessonId]
  writeStorage(next)
}

export function resetProgress(prefix: string) {
  writeStorage(Object.fromEntries(Object.entries(readStorage()).filter(([id]) => !id.startsWith(prefix))))
}

export function useProgress(): ProgressMap {
  return useSyncExternalStore(subscribe, readStorage, () => EMPTY)
}
