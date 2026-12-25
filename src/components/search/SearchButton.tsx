"use client"

import { Search } from "lucide-react"
import { useEffect, useState } from "react"

import { SearchDialog } from "@/components/search/SearchDialog"
import type { Dictionary } from "@/lib/dictionary"
import type { Locale } from "@/lib/i18n"

type Props = {
  locale: Locale
  labels: Dictionary["search"]
  buttonLabel: string
}

export function SearchButton({ locale, labels, buttonLabel }: Props) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={buttonLabel}
        className="flex h-9 items-center gap-2 rounded-lg border border-border bg-surface px-2.5 text-sm text-muted transition-colors hover:border-primary hover:text-fg md:w-56"
      >
        <Search className="size-4 shrink-0" />
        <span className="hidden flex-1 text-left md:block">{buttonLabel}</span>
        <kbd className="hidden rounded border border-border bg-bg-soft px-1.5 font-mono text-[0.65rem] font-semibold md:block">
          Ctrl K
        </kbd>
      </button>
      {open ? <SearchDialog locale={locale} labels={labels} onClose={() => setOpen(false)} /> : null}
    </>
  )
}
