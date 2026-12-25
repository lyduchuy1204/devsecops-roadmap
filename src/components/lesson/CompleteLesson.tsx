"use client"

import { ArrowRight, CircleCheck } from "lucide-react"
import Link from "next/link"

import { buttonClass } from "@/components/ui/Button"
import type { Dictionary } from "@/lib/dictionary"
import { setLessonCompleted, useProgress } from "@/lib/progress"

type NextLesson = {
  href: string
  title: string
}

type Props = {
  lessonId: string
  next: NextLesson | null
  labels: Pick<Dictionary["lesson"], "markComplete" | "completed" | "next">
}

export function CompleteLesson({ lessonId, next, labels }: Props) {
  const done = Boolean(useProgress()[lessonId])

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-3">
      <button
        type="button"
        aria-pressed={done}
        onClick={() => setLessonCompleted(lessonId, !done)}
        className={buttonClass(done ? "outline" : "primary")}
      >
        <CircleCheck className={done ? "size-4 text-success" : "size-4"} />
        {done ? labels.completed : labels.markComplete}
      </button>
      {done && next ? (
        <Link href={next.href} className={buttonClass("primary", "max-w-full")}>
          <span className="truncate">
            {labels.next}: {next.title}
          </span>
          <ArrowRight className="size-4 shrink-0" />
        </Link>
      ) : null}
    </div>
  )
}
