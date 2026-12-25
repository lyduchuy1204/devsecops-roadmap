"use client"

import { createStoredValue } from "@/lib/stored-value"

type Mode = "exam" | "practice" | "review"

export type MockSession = {
  mode: Mode
  startedAt: number
  finishedAt: number | null
  current: number
  done: number[]
  flagged: number[]
  scores: Record<string, number> | null
}

type MockSessions = Readonly<Record<string, MockSession>>

const EMPTY: MockSessions = Object.freeze({})
const MODES: readonly unknown[] = ["exam", "practice", "review"] satisfies Mode[]

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)
const isNumber = (value: unknown) => typeof value === "number"
const isNumberList = (value: unknown) => Array.isArray(value) && value.every(isNumber)

function isSession(value: unknown): value is MockSession {
  return (
    isRecord(value) &&
    MODES.includes(value.mode) &&
    isNumber(value.startedAt) &&
    (value.finishedAt === null || isNumber(value.finishedAt)) &&
    isNumber(value.current) &&
    isNumberList(value.done) &&
    isNumberList(value.flagged) &&
    (value.scores === null || (isRecord(value.scores) && Object.values(value.scores).every(isNumber)))
  )
}

export function parseSessions(raw: string | null): MockSessions {
  if (!raw) return EMPTY
  try {
    const data: unknown = JSON.parse(raw)
    if (!isRecord(data)) return EMPTY
    return Object.fromEntries(
      Object.entries(data).filter((entry): entry is [string, MockSession] => isSession(entry[1])),
    )
  } catch {
    return EMPTY
  }
}

const store = createStoredValue("mock-exams:v1", parseSessions, EMPTY)

export function useMockSession(id: string): MockSession | null {
  return store.useValue()[id] ?? null
}

export function startSession(id: string, mode: "exam" | "practice") {
  const session: MockSession = {
    mode,
    startedAt: Date.now(),
    finishedAt: null,
    current: 1,
    done: [],
    flagged: [],
    scores: null,
  }
  store.write({ ...store.read(), [id]: session })
}

export function updateSession(id: string, change: Partial<MockSession>) {
  const session = store.read()[id]
  if (session) store.write({ ...store.read(), [id]: { ...session, ...change } })
}

export function clearSession(id: string) {
  store.write(Object.fromEntries(Object.entries(store.read()).filter(([key]) => key !== id)))
}
