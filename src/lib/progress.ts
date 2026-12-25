"use client"

import { useSyncExternalStore } from "react"

export type ProgressMap = Readonly<Record<string, number>>

const STORAGE_KEY = "progress:v1"
const EMPTY: ProgressMap = Object.freeze({})
const listeners = new Set<() => void>()

let cachedRaw: string | null = null
let cachedValue: ProgressMap = EMPTY

function readStorage(): ProgressMap {
  let raw: string | null = null
  try {
    raw = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return EMPTY
  }
  if (raw === cachedRaw) return cachedValue

  cachedRaw = raw
  try {
    cachedValue = raw ? (JSON.parse(raw) as ProgressMap) : EMPTY
  } catch {
    cachedValue = EMPTY
  }
  return cachedValue
}

function writeStorage(value: ProgressMap) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  } catch {
    cachedRaw = JSON.stringify(value)
    cachedValue = value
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
  const next: Record<string, number> = {}
  for (const [id, time] of Object.entries(readStorage())) {
    if (!id.startsWith(prefix)) next[id] = time
  }
  writeStorage(next)
}

export function useProgress(): ProgressMap {
  return useSyncExternalStore(subscribe, readStorage, () => EMPTY)
}
