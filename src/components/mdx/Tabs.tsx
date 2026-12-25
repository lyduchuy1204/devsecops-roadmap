"use client"

import clsx from "clsx"
import { Children, useId, useState, type ReactNode } from "react"

type TabsProps = {
  labels: string[]
  children: ReactNode
}

type TabProps = {
  children: ReactNode
}

export function Tabs({ labels, children }: TabsProps) {
  const [active, setActive] = useState(0)
  const id = useId()
  const panels = Children.toArray(children)

  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-border bg-bg-soft px-2 pt-2">
        {labels.map((label, index) => (
          <button
            key={label}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-selected={index === active}
            aria-controls={`${id}-panel-${index}`}
            onClick={() => setActive(index)}
            className={clsx(
              "rounded-t-lg border-b-2 px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors",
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
