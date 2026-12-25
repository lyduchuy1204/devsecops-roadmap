"use client"

import { useEffect, useState } from "react"

import type { TocItem } from "@/lib/toc"

const HEADER_OFFSET = 112

export function useActiveHeading(items: TocItem[]): string | null {
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((element): element is HTMLElement => element !== null)
    let frame = 0

    function update() {
      frame = 0
      const visible = headings.filter((heading) => heading.getClientRects().length > 0)
      const passed = visible.filter((heading) => heading.getBoundingClientRect().top <= HEADER_OFFSET)
      setActiveId(passed.at(-1)?.id ?? null)
    }

    function schedule() {
      if (frame === 0) frame = requestAnimationFrame(update)
    }

    schedule()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [items])

  return activeId
}
