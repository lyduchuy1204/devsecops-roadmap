"use client"

import clsx from "clsx"

import { useActiveHeading } from "@/lib/use-active-heading"
import type { TocItem } from "@/lib/toc"

type Props = {
  items: TocItem[]
  title: string
  showTitle?: boolean
}

export function Toc({ items, title, showTitle = true }: Props) {
  const activeId = useActiveHeading(items)

  return (
    <nav aria-label={title}>
      {showTitle ? <p className="mb-3 text-xs font-bold tracking-wide text-muted uppercase">{title}</p> : null}
      <ul className="space-y-1.5 border-l border-border text-sm">
        {items.map((item) => {
          const active = item.id === activeId
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={active ? "location" : undefined}
                className={clsx(
                  "-ml-px block border-l-2 py-2 leading-5 -outline-offset-2 transition-colors xl:py-0.5",
                  item.level === 3 ? "pl-6" : "pl-3",
                  active ? "border-accent font-semibold text-fg" : "border-transparent text-muted hover:text-fg",
                )}
              >
                {item.text}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
