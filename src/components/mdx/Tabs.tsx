"use client"

import clsx from "clsx"
import { Children, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react"

type TabsProps = {
  labels: string[]
  children: ReactNode
}

type TabProps = {
  children: ReactNode
}

function targetIndex(key: string, active: number, count: number): number | null {
  if (key === "ArrowRight") return (active + 1) % count
  if (key === "ArrowLeft") return (active - 1 + count) % count
  if (key === "Home") return 0
  if (key === "End") return count - 1
  return null
}

export function Tabs({ labels, children }: TabsProps) {
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)
  const id = useId()
  const panels = Children.toArray(children)

  function moveFocus(event: KeyboardEvent) {
    const next = targetIndex(event.key, active, labels.length)
    if (next === null) return
    event.preventDefault()
    setActive(next)
    listRef.current?.querySelectorAll<HTMLElement>("[role=tab]")[next]?.focus()
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <div
        ref={listRef}
        role="tablist"
        aria-label={labels.join(", ")}
        onKeyDown={moveFocus}
        className="flex gap-1 overflow-x-auto border-b border-border bg-bg-soft px-2 pt-2"
      >
        {labels.map((label, index) => (
          <button
            key={label}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-selected={index === active}
            aria-controls={`${id}-panel-${index}`}
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
            className={clsx(
              "h-10 rounded-t-lg border-b-2 px-3.5 text-sm font-semibold whitespace-nowrap -outline-offset-2 transition-colors",
              index === active ? "border-accent bg-surface text-fg" : "border-transparent text-muted hover:text-fg",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {panels.map((panel, index) => (
        <div
          key={index}
          role="tabpanel"
          id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`}
          hidden={index !== active}
          className="space-y-4 p-4"
        >
          {panel}
        </div>
      ))}
    </div>
  )
}

export function Tab({ children }: TabProps) {
  return <>{children}</>
}
