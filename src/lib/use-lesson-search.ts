"use client"

import { useEffect, useMemo, useState } from "react"

import type { Locale } from "@/lib/i18n"
import { loadSearchDocuments } from "@/lib/search-documents"
import { createSearchEngine, searchLessons, type SearchEngine, type SearchResult } from "@/lib/search-engine"

const MIN_QUERY_LENGTH = 2
const engines = new Map<Locale, SearchEngine>()

export type SearchStatus = "loading" | "error" | "short" | "empty" | "found"

type LessonSearch = {
  status: SearchStatus
  results: SearchResult[]
}

async function loadEngine(locale: Locale): Promise<SearchEngine> {
  const engine = engines.get(locale) ?? createSearchEngine(await loadSearchDocuments(locale))
  engines.set(locale, engine)
  return engine
}

export function useLessonSearch(locale: Locale, query: string): LessonSearch {
  const [engine, setEngine] = useState<SearchEngine | null>(() => engines.get(locale) ?? null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    loadEngine(locale).then(
      (loaded) => active && setEngine(loaded),
      () => active && setFailed(true),
    )
    return () => {
      active = false
    }
  }, [locale])

  const short = query.length < MIN_QUERY_LENGTH
  const results = useMemo(
    () => (engine && !short ? searchLessons(engine, query, locale) : []),
    [engine, short, query, locale],
  )

  if (failed) return { status: "error", results }
  if (!engine) return { status: "loading", results }
  if (short) return { status: "short", results }
  return { status: results.length > 0 ? "found" : "empty", results }
}
