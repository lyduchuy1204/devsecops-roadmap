"use client"

import clsx from "clsx"
import { useEffect, useState } from "react"

import type { TocItem } from "@/lib/toc"

type Props = {
  items: TocItem[]
  title: string
}

export function Toc({ items, title }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((element): element is HTMLElement => element !== null)
    if (headings.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting)
        if (visible.length > 0) setActiveId(visible[0].target.id)
      },
      { rootMargin: "-90px 0px -65% 0px" },
    )
    headings.forEach((heading) => observer.observe(heading))
    return () => observer.disconnect()
  }, [items])

  if (items.length === 0) return null

  return (
    <nav aria-label={title}>
      <p className="text-xs font-bold tracking-wide text-muted uppercase">{title}</p>
      <ul className="mt-3 space-y-1.5 border-l border-border text-sm">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className={clsx(
                "-ml-px block border-l-2 py-0.5 leading-5 transition-colors",
                item.level === 3 ? "pl-6" : "pl-3",
                activeId === item.id
                  ? "border-accent font-semibold text-fg"
                  : "border-transparent text-muted hover:text-fg",
              )}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
