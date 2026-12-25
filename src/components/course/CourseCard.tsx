import { ArrowRight } from "lucide-react"
import Link from "next/link"

import { CourseCover } from "@/components/course/CourseCover"
import { Badge, ExamBadge } from "@/components/ui/Badge"
import { courseHours, type Course } from "@/lib/courses"
import type { Dictionary } from "@/lib/dictionary"
import { format } from "@/lib/format"
import type { Locale } from "@/lib/i18n"

type Props = {
  course: Course
  locale: Locale
  dict: Dictionary
}

export function CourseCard({ course, locale, dict }: Props) {
  const { id, title, summary, topics, exams, track } = course
  const action = "inline-flex items-center gap-1.5 text-sm font-bold text-link"

  return (
    <article className="group relative flex h-full flex-col">
      <CourseCover courseId={id} className="w-full" />
      <h3 className="mt-3 leading-snug font-bold">
        {track ? (
          <Link href={`/${locale}/learn/${id}`} className="after:absolute after:inset-0 after:rounded-xl">
            {title[locale]}
          </Link>
        ) : (
          title[locale]
        )}
      </h3>
      <p className="mt-1 text-sm leading-6 text-muted">{summary[locale]}</p>
      <p className="mt-2 text-xs leading-5 font-semibold">
        {track
          ? [
              format(dict.course.lessonCount, { count: track.lessons.length }),
              format(dict.course.duration, { hours: courseHours(track) }),
            ].join(" · ")
          : topics.join(" · ")}
      </p>
      <div className="mt-2.5 mb-3 flex flex-wrap items-center gap-1.5">
        <Badge tone={track ? "success" : "neutral"}>{track ? dict.roadmap.available : dict.roadmap.planned}</Badge>
        {exams.map((exam) => (
          <ExamBadge key={exam} exam={exam} />
        ))}
      </div>
      {track ? (
        <span className={`mt-auto ${action} group-hover:underline`}>
          {dict.roadmap.open}
          <ArrowRight className="size-4" />
        </span>
      ) : (
        <Link href={`/${locale}/contribute`} className={`mt-auto self-start ${action} hover:underline`}>
          {dict.roadmap.help}
        </Link>
      )}
    </article>
  )
}
