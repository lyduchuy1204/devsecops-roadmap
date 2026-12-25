"use client"

import clsx from "clsx"
import { Check } from "lucide-react"

import { useProgress } from "@/lib/progress"

type Props = {
  lessonId: string
  label: string
  className?: string
}

export function LessonCheck({ lessonId, label, className }: Props) {
  const done = Boolean(useProgress()[lessonId])

  return (
    <span
      className={clsx(
        "grid size-[1.15rem] shrink-0 place-items-center rounded-full border",
        done ? "border-success bg-success text-bg" : "border-border-control",
        className,
      )}
    >
      {done ? <Check className="size-3" strokeWidth={3} /> : null}
      {done ? <span className="sr-only">{label}</span> : null}
    </span>
  )
}
