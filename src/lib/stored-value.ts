"use client"

import { useSyncExternalStore } from "react"

type StoredValue<T> = {
  read: () => T
  write: (value: T) => void
  useValue: () => T
}

export function createStoredValue<T>(key: string, parse: (raw: string | null) => T, empty: T): StoredValue<T> {
  const listeners = new Set<() => void>()
  let cachedRaw: string | null = null
  let cachedValue = empty
  let storageBlocked = false

  function read(): T {
    if (storageBlocked) return cachedValue
    try {
      const raw = window.localStorage.getItem(key)
      if (raw !== cachedRaw) {
        cachedRaw = raw
        cachedValue = parse(raw)
      }
    } catch {
      storageBlocked = true
    }
    return cachedValue
  }

  function write(value: T) {
    cachedValue = value
    try {
      const raw = JSON.stringify(value)
      window.localStorage.setItem(key, raw)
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

  return { read, write, useValue: () => useSyncExternalStore(subscribe, read, () => empty) }
}
