"use client"

import { ChevronDown, ChevronsDownUp, ChevronsUpDown } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

import { LessonCheck } from "@/components/lesson/LessonCheck"
import { ExamBadge } from "@/components/ui/Badge"
import type { Dictionary } from "@/lib/dictionary"
import { format } from "@/lib/format"
import { useProgress } from "@/lib/progress"

type LessonItem = {
  id: string
  href: string
  title: string
  description: string
  minutes: number
  exams: string[]
}

export type ModuleItem = {
  slug: string
  number: number
  title: string
  description: string
  lessons: LessonItem[]
}

type Props = {
  modules: ModuleItem[]
  completedLabel: string
  labels: Pick<Dictionary["course"], "content" | "module" | "minutes" | "lessonProgress" | "expandAll" | "collapseAll">
}

export function ModuleList({ modules, completedLabel, labels }: Props) {
  const progress = useProgress()
  const [openSlugs, setOpenSlugs] = useState<string[]>(() => modules.slice(0, 1).map((item) => item.slug))
  const allOpen = openSlugs.length === modules.length

  function setOpen(slug: string, open: boolean) {
    setOpenSlugs((current) => {
      if (current.includes(slug) === open) return current
      return open ? [...current, slug] : current.filter((item) => item !== slug)
    })
  }

  useEffect(() => {
    function openLinkedModule() {
      const slug = window.location.hash.slice(1)
      if (!modules.some((item) => item.slug === slug)) return
      setOpenSlugs((current) => (current.includes(slug) ? current : [...current, slug]))
    }

    openLinkedModule()
    window.addEventListener("hashchange", openLinkedModule)
    return () => window.removeEventListener("hashchange", openLinkedModule)
  }, [modules])

  return (
    <section aria-labelledby="course-content" className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="course-content" className="text-2xl font-extrabold tracking-tight">
          {labels.content}
        </h2>
        <button
          type="button"
          onClick={() => setOpenSlugs(allOpen ? [] : modules.map((item) => item.slug))}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-border-control bg-surface px-3 text-sm font-semibold transition-colors hover:border-primary"
        >
          {allOpen ? <ChevronsDownUp className="size-4" /> : <ChevronsUpDown className="size-4" />}
          {allOpen ? labels.collapseAll : labels.expandAll}
        </button>
      </div>

      <ol className="mt-6 space-y-4">
        {modules.map((item) => {
          const done = item.lessons.filter((lesson) => progress[lesson.id]).length
          return (
            <li key={item.slug} id={item.slug}>
              <details
                open={openSlugs.includes(item.slug)}
                onToggle={(event) => setOpen(item.slug, event.currentTarget.open)}
                className="collapsible group overflow-hidden rounded-2xl border border-border bg-surface"
              >
                <summary className="flex cursor-pointer list-none items-center gap-4 rounded-2xl bg-bg-soft group-open:rounded-b-none px-4 py-4 -outline-offset-2 transition-colors sm:px-5 hover:bg-primary-soft [&::-webkit-details-marker]:hidden">
                  <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-xs font-bold tracking-wide text-muted uppercase">
                        {labels.module} {String(item.number).padStart(2, "0")}
                      </p>
                      <h3 className="mt-0.5 text-lg font-bold tracking-tight">{item.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-muted">{item.description}</p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-muted">
                      {format(labels.lessonProgress, { done, total: item.lessons.length })}
                    </span>
                  </div>
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-surface">
                    <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
                  </span>
                </summary>
                <ol className="divide-y divide-border border-t border-border">
                  {item.lessons.map((lesson) => (
                    <li key={lesson.id}>
                      <Link
                        href={lesson.href}
                        className="flex items-start gap-3 px-4 py-3.5 -outline-offset-2 transition-colors hover:bg-bg-soft sm:px-5"
                      >
                        <LessonCheck lessonId={lesson.id} label={completedLabel} className="mt-1" />
                        <span className="grid min-w-0 flex-1 gap-x-4 sm:grid-cols-[minmax(0,1fr)_auto]">
                          <span className="font-semibold">{lesson.title}</span>
                          <span className="mt-1 flex items-center gap-2 sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:mt-0.5 sm:flex-col sm:items-end sm:gap-1.5">
                            <span className="text-xs font-medium text-muted">
                              {format(labels.minutes, { minutes: lesson.minutes })}
                            </span>
                            <span className="flex gap-1">
                              {lesson.exams.map((exam) => (
                                <ExamBadge key={exam} exam={exam} />
                              ))}
                            </span>
                          </span>
                          <span className="mt-1 line-clamp-2 text-sm leading-6 text-muted sm:mt-0.5">
                            {lesson.description}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </details>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
