"use client"

import { Search } from "lucide-react"
import dynamic from "next/dynamic"
import { useEffect, useRef, useState } from "react"

import type { Dictionary } from "@/lib/dictionary"
import type { Locale } from "@/lib/i18n"
import { loadSearchDocuments } from "@/lib/search-documents"

const SearchDialog = dynamic(() => import("@/components/search/SearchDialog"), { ssr: false })

type Props = {
  locale: Locale
  labels: Dictionary["search"]
  buttonLabel: string
}

export function SearchButton({ locale, labels, buttonLabel }: Props) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function openOnShortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener("keydown", openOnShortcut)
    return () => window.removeEventListener("keydown", openOnShortcut)
  }, [])

  function preload() {
    void loadSearchDocuments(locale)
  }

  function close() {
    setOpen(false)
    if (document.activeElement === document.body) buttonRef.current?.focus()
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        onPointerEnter={preload}
        onFocus={preload}
        aria-haspopup="dialog"
        aria-label={buttonLabel}
        className="flex h-10 min-w-10 items-center justify-center gap-2.5 rounded-full border border-border-control bg-bg-soft px-2.5 text-sm text-muted transition-colors hover:border-primary hover:text-fg md:w-full md:px-4"
      >
        <Search className="size-4 shrink-0" />
        <span className="hidden flex-1 truncate text-left md:block">{buttonLabel}</span>
        <kbd className="hidden rounded border border-border bg-surface px-1.5 font-mono text-[0.65rem] font-semibold md:block">
          Ctrl K
        </kbd>
      </button>
      {open ? <SearchDialog locale={locale} labels={labels} onClose={close} /> : null}
    </>
  )
}
