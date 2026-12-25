"use client"

import clsx from "clsx"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"

type Item = {
  id: string
  stageId: string
  card: ReactNode
}

type Props = {
  stages: { id: string; title: string }[]
  items: Item[]
  labels: { topics: string; all: string; previous: string; next: string }
}

const ALL = "all"

const arrowClass =
  "absolute top-[calc((100cqw-3.75rem)/4*9/32)] z-10 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-border bg-surface text-fg shadow-card transition-colors hover:border-primary disabled:invisible lg:grid"

export function CourseCatalog({ stages, items, labels }: Props) {
  const rowRef = useRef<HTMLUListElement>(null)
  const [stageId, setStageId] = useState(ALL)
  const [edges, setEdges] = useState({ start: true, end: true })
  const visible = stageId === ALL ? items : items.filter((item) => item.stageId === stageId)

  function readEdges() {
    const row = rowRef.current
    if (!row) return
    setEdges({ start: row.scrollLeft <= 1, end: row.scrollLeft + row.clientWidth >= row.scrollWidth - 1 })
  }

  useEffect(() => {
    const row = rowRef.current
    if (!row) return
    const observer = new ResizeObserver(readEdges)
    observer.observe(row)
    return () => observer.disconnect()
  }, [stageId])

  function scroll(direction: 1 | -1) {
    const row = rowRef.current
    row?.scrollBy({ left: direction * row.clientWidth })
  }

  return (
    <div>
      <div
        role="group"
        aria-label={labels.topics}
        className="-mx-5 flex gap-6 overflow-x-auto border-b border-border px-5 [scrollbar-width:none] lg:mx-0 lg:px-0"
      >
        {[{ id: ALL, title: labels.all }, ...stages].map((stage) => (
          <button
            key={stage.id}
            type="button"
            aria-pressed={stage.id === stageId}
            onClick={() => setStageId(stage.id)}
            className={clsx(
              "h-12 shrink-0 border-b-2 text-sm font-bold whitespace-nowrap -outline-offset-2 transition-colors",
              stage.id === stageId ? "border-primary text-fg" : "border-transparent text-muted hover:text-fg",
            )}
          >
            {stage.title}
          </button>
        ))}
      </div>

      <div className="@container relative mt-6">
        <button
          type="button"
          aria-label={labels.previous}
          disabled={edges.start}
          onClick={() => scroll(-1)}
          className={clsx(arrowClass, "-left-5")}
        >
          <ChevronLeft className="size-6" />
        </button>
        <ul
          key={stageId}
          ref={rowRef}
          onScroll={readEdges}
          className="-mx-5 grid snap-x snap-mandatory scroll-px-5 auto-cols-[72%] grid-flow-col gap-5 overflow-x-auto px-5 py-1 [scrollbar-width:none] motion-safe:scroll-smooth sm:auto-cols-[42%] md:auto-cols-[31%] lg:-mx-1 lg:scroll-px-1 lg:auto-cols-[calc((100cqw-3.75rem)/4)] lg:px-1"
        >
          {visible.map((item) => (
            <li key={item.id} className="snap-start">
              {item.card}
            </li>
          ))}
        </ul>
        <button
          type="button"
          aria-label={labels.next}
          disabled={edges.end}
          onClick={() => scroll(1)}
          className={clsx(arrowClass, "-right-5")}
        >
          <ChevronRight className="size-6" />
        </button>
      </div>
    </div>
  )
}
