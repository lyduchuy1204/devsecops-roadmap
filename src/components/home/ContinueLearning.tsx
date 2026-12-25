"use client"

import Link from "next/link"

import { CourseCover } from "@/components/course/CourseCover"
import { ProgressBar } from "@/components/ui/ProgressBar"
import { format } from "@/lib/format"
import type { Locale } from "@/lib/i18n"
import { summarizeProgress, useProgress } from "@/lib/progress"

type StartedCourse = {
  id: string
  title: string
  lessons: { id: string; title: string }[]
}

type Props = {
  locale: Locale
  courses: StartedCourse[]
  labels: { title: string; next: string; progress: string }
}

export function ContinueLearning({ locale, courses, labels }: Props) {
  const progress = useProgress()
  const started = courses.flatMap((course) => {
    const { done, next, percent } = summarizeProgress(course.lessons, progress)
    return done > 0 && next ? [{ ...course, done, next, percent }] : []
  })
  if (started.length === 0) return null

  return (
    <section aria-labelledby="continue-learning" className="container-page pt-12">
      <h2 id="continue-learning" className="text-2xl font-extrabold tracking-tight">
        {labels.title}
      </h2>
      <ul className="mt-5 grid gap-4 lg:grid-cols-2">
        {started.map(({ id, title, lessons, done, next, percent }) => (
          <li key={id}>
            <article className="group relative grid gap-4 rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-primary sm:grid-cols-[11rem_minmax(0,1fr)] sm:items-center">
              <CourseCover courseId={id} className="hidden w-full sm:block" />
              <div className="min-w-0">
                <p id={`continue-${id}`} className="text-sm font-semibold text-muted">
                  {title}
                </p>
                <h3 className="mt-1 leading-snug font-bold">
                  <Link href={`/${locale}/learn/${next.id}`} className="after:absolute after:inset-0 after:rounded-2xl">
                    {format(labels.next, { lesson: next.title })}
                  </Link>
                </h3>
                <div className="mt-3">
                  <ProgressBar percent={percent} labelledBy={`continue-${id}`} />
                </div>
                <p className="mt-2 text-xs text-muted">{format(labels.progress, { done, total: lessons.length })}</p>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  )
}
