import MiniSearch from "minisearch"

import { searchSynonyms } from "@/config/search-synonyms"
import type { Locale } from "@/lib/i18n"
import type { SearchDocument } from "@/lib/search-index"
import { normalizeText, splitTerms } from "@/lib/search-text"

export type SearchEngine = MiniSearch<SearchDocument>

export type SearchResult = Omit<SearchDocument, "words"> & {
  score: number
}

const MAX_RESULTS = 16
const MAX_SECTIONS_PER_LESSON = 3
const MIN_PREFIX_LENGTH = 4
const MIN_FUZZY_LENGTH = 6
const SYNONYM_BOOST = 1.5

const titleFields: Record<string, (document: SearchDocument) => string> = {
  lesson: (document) => (document.heading ? "" : document.title),
  parent: (document) => (document.heading ? document.title : ""),
}

export function createSearchEngine(documents: SearchDocument[]): SearchEngine {
  const engine = new MiniSearch<SearchDocument>({
    fields: ["lesson", "parent", "heading", "snippet", "words"],
    storeFields: ["url", "title", "heading", "module", "snippet"],
    extractField: (document, field) => titleFields[field]?.(document) ?? document[field as keyof SearchDocument],
    tokenize: splitTerms,
    processTerm: (term) => term,
    searchOptions: {
      boost: { lesson: 10, heading: 3 },
      combineWith: "AND",
      prefix: (term, index, terms) => index === terms.length - 1 || term.length >= MIN_PREFIX_LENGTH,
      fuzzy: (term) => (term.length >= MIN_FUZZY_LENGTH ? 0.2 : false),
    },
  })
  engine.addAll(documents)
  return engine
}

function translateSynonyms(query: string, locale: Locale): string {
  return Object.entries(searchSynonyms[locale])
    .reduce((text, [phrase, term]) => text.replaceAll(` ${normalizeText(phrase)} `, ` ${term} `), ` ${query} `)
    .trim()
}

function keepBestScores(results: SearchResult[]): SearchResult[] {
  const best = new Map<string, SearchResult>()
  for (const result of results) {
    if (result.score > (best.get(result.id)?.score ?? 0)) best.set(result.id, result)
  }
  return [...best.values()].sort((a, b) => b.score - a.score)
}

function groupByLesson(results: SearchResult[]): SearchResult[] {
  const groups = new Map<string, SearchResult[]>()
  for (const result of results) {
    const lessonId = result.id.split("#")[0]
    groups.set(lessonId, [...(groups.get(lessonId) ?? []), result])
  }
  return [...groups.values()].flatMap((group) => [
    ...group.filter((result) => !result.heading),
    ...group.filter((result) => result.heading).slice(0, MAX_SECTIONS_PER_LESSON),
  ])
}

export function searchLessons(engine: SearchEngine, text: string, locale: Locale): SearchResult[] {
  const query = splitTerms(text).join(" ")
  const translated = translateSynonyms(query, locale)
  const results = [
    ...engine.search(query),
    ...(translated === query ? [] : engine.search(translated, { boostDocument: () => SYNONYM_BOOST })),
  ]
  return groupByLesson(keepBestScores(results as unknown as SearchResult[])).slice(0, MAX_RESULTS)
}
