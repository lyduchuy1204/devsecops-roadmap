import clsx from "clsx"
import { CornerDownLeft, FileText, Hash } from "lucide-react"
import Link from "next/link"

import type { SearchResult } from "@/lib/search-engine"

export const RESULTS_ID = "search-results"

export function optionId(index: number): string {
  return `search-option-${index}`
}

type Props = {
  results: SearchResult[]
  activeIndex: number
  label: string
  onHover: (index: number) => void
  onOpen: () => void
}

export function SearchResults({ results, activeIndex, label, onHover, onOpen }: Props) {
  return (
    <ul
      id={RESULTS_ID}
      role="listbox"
      aria-label={label}
      className="thin-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain p-2"
    >
      {results.map((result, index) => {
        const Icon = result.heading ? Hash : FileText
        const active = index === activeIndex
        return (
          <li key={result.id} role="presentation">
            <Link
              id={optionId(index)}
              href={result.url}
              prefetch={false}
              role="option"
              aria-selected={active}
              tabIndex={-1}
              onClick={onOpen}
              onMouseMove={() => onHover(index)}
              className={clsx("flex items-start gap-3 rounded-xl px-3 py-2.5", active && "bg-primary-soft")}
            >
              <Icon className="mt-1 size-4 shrink-0 text-muted" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs text-muted">{result.module}</span>
                <span className="line-clamp-2 text-sm leading-5 font-semibold sm:line-clamp-1">
                  {result.heading ? `${result.title} › ${result.heading}` : result.title}
                </span>
                <span className="line-clamp-1 text-xs leading-5 text-muted">{result.snippet}</span>
              </span>
              {active ? <CornerDownLeft className="mt-1 size-4 shrink-0 text-muted" /> : null}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
