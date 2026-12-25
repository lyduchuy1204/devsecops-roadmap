"use client"

import { CornerDownLeft, FileText, Hash, Search, X } from "lucide-react"
import MiniSearch from "minisearch"
import { useRouter } from "next/navigation"
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react"

import type { Dictionary } from "@/lib/dictionary"
import { format } from "@/lib/format"
import type { Locale } from "@/lib/i18n"
import type { SearchDocument } from "@/lib/search-index"

type Index = MiniSearch<SearchDocument>

type ReadyState = {
  status: "ready"
  index: Index
}

type LoadState = { status: "loading" } | { status: "error" } | ReadyState

const MAX_RESULTS = 12
const indexCache = new Map<Locale, Promise<Index>>()

function normalize(term: string): string {
  return term.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d")
}

function loadIndex(locale: Locale): Promise<Index> {
  let pending = indexCache.get(locale)
  if (!pending) {
    pending = fetch(`/${locale}/search.json`)
      .then((response) => {
        if (!response.ok) throw new Error(`Search index request failed: ${response.status}`)
        return response.json() as Promise<SearchDocument[]>
      })
      .then((documents) => {
        const index = new MiniSearch<SearchDocument>({
          fields: ["title", "heading", "text"],
          storeFields: ["url", "title", "heading", "group", "text"],
          processTerm: normalize,
          searchOptions: {
            boost: { title: 3, heading: 2 },
            prefix: true,
            fuzzy: 0.15,
            combineWith: "AND",
            processTerm: normalize,
          },
        })
        index.addAll(documents)
        return index
      })
    pending.catch(() => indexCache.delete(locale))
    indexCache.set(locale, pending)
  }
  return pending
}

type Props = {
  locale: Locale
  labels: Dictionary["search"]
  onClose: () => void
}

export function SearchDialog({ locale, labels, onClose }: Props) {
  const router = useRouter()
  const [state, setState] = useState<LoadState>({ status: "loading" })
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState(0)
  const listRef = useRef<HTMLUListElement>(null)
  const deferredQuery = useDeferredValue(query.trim())

  useEffect(() => {
    let active = true
    loadIndex(locale).then(
      (index) => active && setState({ status: "ready", index }),
      () => active && setState({ status: "error" }),
    )
    return () => {
      active = false
    }
  }, [locale])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

  const results = useMemo(() => {
    if (state.status !== "ready" || deferredQuery.length < 2) return []
    return state.index.search(deferredQuery).slice(0, MAX_RESULTS) as unknown as (SearchDocument & { id: string })[]
  }, [state, deferredQuery])

  const activeIndex = Math.min(selected, Math.max(results.length - 1, 0))

  function open(url: string) {
    onClose()
    router.push(url)
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape") {
      onClose()
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      if (results.length === 0) return
      const step = event.key === "ArrowDown" ? 1 : -1
      const next = (activeIndex + step + results.length) % results.length
      setSelected(next)
      listRef.current?.children[next]?.scrollIntoView({ block: "nearest" })
    } else if (event.key === "Enter" && results[activeIndex]) {
      event.preventDefault()
      open(results[activeIndex].url)
    }
  }

  let message: string | null = null
  if (state.status === "loading") message = labels.loading
  else if (state.status === "error") message = labels.error
  else if (deferredQuery.length < 2) message = labels.hint
  else if (results.length === 0) message = format(labels.empty, { query: deferredQuery })

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#0c0d22]/60 p-4 pt-[10vh] backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={labels.placeholder}
        onKeyDown={onKeyDown}
        className="flex max-h-[70vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card"
      >
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="size-5 shrink-0 text-muted" />
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setSelected(0)
            }}
            placeholder={labels.placeholder}
            aria-label={labels.placeholder}
            className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.close}
            className="grid size-8 place-items-center rounded-lg text-muted hover:bg-bg-soft hover:text-fg"
          >
            <X className="size-4" />
          </button>
        </div>

        {message ? (
          <p className="px-5 py-8 text-center text-sm text-muted">{message}</p>
        ) : (
          <ul ref={listRef} className="thin-scrollbar flex-1 overflow-y-auto p-2">
            {results.map((result, index) => {
              const Icon = result.heading ? Hash : FileText
              return (
                <li key={result.id}>
                  <a
                    href={result.url}
                    onClick={(event) => {
                      event.preventDefault()
                      open(result.url)
                    }}
                    onMouseMove={() => setSelected(index)}
                    aria-current={index === activeIndex ? "true" : undefined}
                    className={`flex items-start gap-3 rounded-xl px-3 py-2.5 ${
                      index === activeIndex ? "bg-primary-soft" : ""
                    }`}
                  >
                    <Icon className="mt-1 size-4 shrink-0 text-muted" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs text-muted">{result.group}</span>
                      <span className="block truncate text-sm font-semibold">
                        {result.heading ? `${result.title} › ${result.heading}` : result.title}
                      </span>
                      <span className="line-clamp-1 text-xs text-muted">{result.text}</span>
                    </span>
                    {index === activeIndex ? <CornerDownLeft className="mt-1 size-4 shrink-0 text-muted" /> : null}
                  </a>
                </li>
              )
            })}
          </ul>
        )}

        <div className="hidden items-center gap-4 border-t border-border px-4 py-2.5 text-xs text-muted sm:flex">
          <span>
            <kbd className="font-mono font-semibold">↑ ↓</kbd> {labels.navigate}
          </span>
          <span>
            <kbd className="font-mono font-semibold">Enter</kbd> {labels.select}
          </span>
          <span>
            <kbd className="font-mono font-semibold">Esc</kbd> {labels.escape}
          </span>
        </div>
      </div>
    </div>
  )
}
