"use client"

import { ArrowRight, CircleCheck } from "lucide-react"
import Link from "next/link"
import { useRef } from "react"

import { ResetProgress } from "@/components/course/ResetProgress"
import { buttonClass } from "@/components/ui/Button"
import { ProgressBar } from "@/components/ui/ProgressBar"
import type { Dictionary } from "@/lib/dictionary"
import { format } from "@/lib/format"
import { resetProgress, summarizeProgress, useProgress } from "@/lib/progress"

type LessonLink = {
  id: string
  href: string
  title: string
}

type Props = {
  trackId: string
  lessons: LessonLink[]
  practiceHref: string
  labels: Pick<
    Dictionary["course"],
    | "progress"
    | "progressValue"
    | "continue"
    | "start"
    | "finished"
    | "practice"
    | "reset"
    | "resetQuestion"
    | "resetConfirm"
    | "resetCancel"
  >
}

export function CourseProgress({ trackId, lessons, practiceHref, labels }: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const { done, next, percent } = summarizeProgress(lessons, useProgress())

  function reset() {
    resetProgress(`${trackId}/`)
    headingRef.current?.focus()
  }

  return (
    <section
      aria-labelledby="course-progress"
      className="rounded-2xl border border-border bg-surface p-5 lg:col-start-2 lg:row-start-1"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 ref={headingRef} id="course-progress" tabIndex={-1} className="rounded text-sm font-bold">
          {labels.progress}
        </h2>
        <span className="text-sm font-bold">{percent}%</span>
      </div>
      <div className="mt-3">
        <ProgressBar percent={percent} labelledBy="course-progress" />
      </div>
      <p className="mt-2 text-xs text-muted">{format(labels.progressValue, { done, total: lessons.length })}</p>

      {next ? (
        <Link href={next.href} className={buttonClass("primary", "mt-4 w-full")}>
          <span className="truncate">{done > 0 ? `${labels.continue}: ${next.title}` : labels.start}</span>
          <ArrowRight className="size-4 shrink-0" />
        </Link>
      ) : (
        <>
          <p className="mt-4 flex items-start gap-2 rounded-lg bg-success-soft px-3 py-2.5 text-sm leading-6 font-semibold text-success">
            <CircleCheck className="mt-1 size-4 shrink-0" />
            {labels.finished}
          </p>
          <Link href={practiceHref} className={buttonClass("primary", "mt-3 w-full")}>
            {labels.practice}
            <ArrowRight className="size-4 shrink-0" />
          </Link>
        </>
      )}
      {done > 0 ? <ResetProgress labels={labels} onConfirm={reset} /> : null}
    </section>
  )
}
