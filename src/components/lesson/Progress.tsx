"use client"

import clsx from "clsx"
import { ArrowRight, Check, CircleCheck } from "lucide-react"
import Link from "next/link"

import { buttonClass } from "@/components/ui/Button"
import type { Dictionary } from "@/lib/dictionary"
import { format } from "@/lib/format"
import { resetProgress, setLessonCompleted, useProgress } from "@/lib/progress"

type LessonCheckProps = {
  lessonId: string
  className?: string
}

type CompleteButtonProps = {
  lessonId: string
  labels: Pick<Dictionary["lesson"], "markComplete" | "completed">
}

type LessonLink = {
  id: string
  href: string
  title: string
}

type CourseProgressProps = {
  trackId: string
  lessons: LessonLink[]
  labels: Pick<Dictionary["course"], "progress" | "progressValue" | "continue" | "start" | "reset">
}

export function LessonCheck({ lessonId, className }: LessonCheckProps) {
  const done = Boolean(useProgress()[lessonId])
  return (
    <span
      aria-hidden="true"
      className={clsx(
        "grid size-[1.15rem] shrink-0 place-items-center rounded-full border",
        done ? "border-success bg-success text-bg" : "border-border",
        className,
      )}
    >
      {done ? <Check className="size-3" strokeWidth={3} /> : null}
    </span>
  )
}

export function CompleteButton({ lessonId, labels }: CompleteButtonProps) {
  const done = Boolean(useProgress()[lessonId])
  return (
    <button
      type="button"
      aria-pressed={done}
      onClick={() => setLessonCompleted(lessonId, !done)}
      className={buttonClass(done ? "outline" : "primary", done ? "border-success text-success" : undefined)}
    >
      <CircleCheck className="size-4" />
      {done ? labels.completed : labels.markComplete}
    </button>
  )
}

export function CourseProgress({ trackId, lessons, labels }: CourseProgressProps) {
  const progress = useProgress()
  const done = lessons.filter((lesson) => progress[lesson.id]).length
  const next = lessons.find((lesson) => !progress[lesson.id]) ?? lessons[0]
  const percent = lessons.length === 0 ? 0 : Math.round((done / lessons.length) * 100)

  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-bold">{labels.progress}</h2>
        <span className="text-sm font-bold">{percent}%</span>
      </div>
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-bg-soft"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label={labels.progress}
      >
        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-2 text-xs text-muted">{format(labels.progressValue, { done, total: lessons.length })}</p>

      {next ? (
        <Link href={next.href} className={buttonClass("primary", "mt-4 w-full")}>
          <span className="truncate">{done > 0 ? `${labels.continue}: ${next.title}` : labels.start}</span>
          <ArrowRight className="size-4 shrink-0" />
        </Link>
      ) : null}
      {done > 0 ? (
        <button
          type="button"
          onClick={() => resetProgress(`${trackId}/`)}
          className="mt-3 w-full text-center text-xs font-semibold text-muted underline-offset-2 hover:underline"
        >
          {labels.reset}
        </button>
      ) : null}
    </div>
  )
}
