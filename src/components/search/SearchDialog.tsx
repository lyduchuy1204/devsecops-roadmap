"use client"

import { Search, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react"

import { SearchHints } from "@/components/search/SearchHints"
import { optionId, RESULTS_ID, SearchResults } from "@/components/search/SearchResults"
import type { Dictionary } from "@/lib/dictionary"
import { format } from "@/lib/format"
import type { Locale } from "@/lib/i18n"
import { useLessonSearch, type SearchStatus } from "@/lib/use-lesson-search"

type Props = {
  locale: Locale
  labels: Dictionary["search"]
  onClose: () => void
}

export default function SearchDialog({ locale, labels, onClose }: Props) {
  const router = useRouter()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState("")
  const [activeIndex, setActiveIndex] = useState(0)
  const { status, results } = useLessonSearch(locale, query.trim())
  const found = status === "found"

  const messages: Record<SearchStatus, string> = {
    loading: labels.loading,
    error: labels.error,
    short: labels.hint,
    empty: format(labels.empty, { query: query.trim() }),
    found: format(labels.count, { count: results.length }),
  }

  useEffect(() => {
    if (!dialogRef.current?.open) dialogRef.current?.showModal()
  }, [])

  function close() {
    dialogRef.current?.close()
  }

  function closeOnBackdrop(event: MouseEvent) {
    if (event.target === event.currentTarget) close()
  }

  function closeOnShortcut(event: KeyboardEvent) {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k") return
    event.preventDefault()
    close()
  }

  function moveActive(step: number) {
    const next = (activeIndex + step + results.length) % results.length
    setActiveIndex(next)
    document.getElementById(optionId(next))?.scrollIntoView({ block: "nearest" })
  }

  function onInputKeyDown(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing || !found) return
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      moveActive(event.key === "ArrowDown" ? 1 : -1)
    } else if (event.key === "Enter") {
      event.preventDefault()
      close()
      router.push(results[activeIndex].url)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={labels.title}
      onClose={onClose}
      onMouseDown={closeOnBackdrop}
      onKeyDown={closeOnShortcut}
      className="mx-auto mt-4 w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-2xl border border-border bg-surface text-fg shadow-card backdrop:bg-[#0c0d22]/60 backdrop:backdrop-blur-sm sm:mt-[10vh]"
    >
      <div className="flex max-h-[min(42rem,75dvh)] flex-col">
        <div className="flex items-center gap-3 border-b-2 border-border pr-2 pl-4 has-[input:focus-visible]:border-focus">
          <Search className="size-5 shrink-0 text-muted" />
          <input
            type="text"
            role="combobox"
            aria-expanded={found}
            aria-controls={RESULTS_ID}
            aria-activedescendant={found ? optionId(activeIndex) : undefined}
            aria-autocomplete="list"
            aria-label={labels.title}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="go"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveIndex(0)
            }}
            onKeyDown={onInputKeyDown}
            placeholder={labels.placeholder}
            className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
          />
          <button
            type="button"
            onClick={close}
            aria-label={labels.close}
            className="grid size-10 shrink-0 place-items-center rounded-lg text-muted hover:bg-bg-soft hover:text-fg"
          >
            <X className="size-4" />
          </button>
        </div>

        <p role="status" className={found ? "sr-only" : "px-5 py-8 text-center text-sm wrap-anywhere text-muted"}>
          {messages[status]}
        </p>
        {found ? (
          <SearchResults
            results={results}
            activeIndex={activeIndex}
            label={labels.results}
            onHover={setActiveIndex}
            onOpen={close}
          />
        ) : null}

        <SearchHints labels={labels} />
      </div>
    </dialog>
  )
}
