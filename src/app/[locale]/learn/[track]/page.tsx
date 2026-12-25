import { BookOpen, Clock, ExternalLink, ListChecks, ShieldCheck } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { CourseProgress } from "@/components/course/CourseProgress"
import { ModuleList } from "@/components/course/ModuleList"
import { Badge, ExamBadge } from "@/components/ui/Badge"
import { PageHeader } from "@/components/ui/PageHeader"
import { getExams, getTrack, getTracks, lessonPath } from "@/lib/content"
import { courseHours } from "@/lib/courses"
import { getDictionary } from "@/lib/dictionary"
import { format } from "@/lib/format"
import { isLocale } from "@/lib/i18n"
import { notFoundMetadata, pageMetadata } from "@/lib/metadata"

type Props = PageProps<"/[locale]/learn/[track]">

export const instant = false

export function generateStaticParams() {
  return getTracks().map((track) => ({ track: track.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, track: trackId } = await params
  const track = getTrack(trackId)
  if (!isLocale(locale) || !track) return notFoundMetadata(locale)
  return pageMetadata({
    locale,
    path: `/learn/${track.id}`,
    title: track.title[locale],
    description: track.description[locale],
  })
}

export default async function CoursePage({ params }: Props) {
  const { locale, track: trackId } = await params
  const track = getTrack(trackId)
  if (!isLocale(locale) || !track) notFound()

  const dict = getDictionary(locale)
  const exams = getExams().filter((exam) => exam.trackId === track.id)
  const modules = track.modules.map((courseModule) => ({
    slug: courseModule.slug,
    number: courseModule.number,
    title: courseModule.title[locale],
    description: courseModule.description[locale],
    lessons: courseModule.lessons.map((lesson) => ({
      id: lesson.id,
      href: `/${locale}${lessonPath(lesson)}`,
      title: lesson.title[locale],
      description: lesson.description[locale],
      minutes: lesson.minutes,
      exams: lesson.exams,
    })),
  }))

  return (
    <>
      <PageHeader label={dict.course.label} title={track.title[locale]} subtitle={track.description[locale]}>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Badge tone="primary">
            <BookOpen className="size-3.5" />
            {format(dict.course.moduleCount, { count: track.modules.length })} ·{" "}
            {format(dict.course.lessonCount, { count: track.lessons.length })}
          </Badge>
          <Badge tone="primary">
            <Clock className="size-3.5" />
            {format(dict.course.duration, { hours: courseHours(track) })}
          </Badge>
          {track.version ? (
            <Badge tone="accent">
              <ShieldCheck className="size-3.5" />
              {format(dict.course.version, { version: track.version })}
            </Badge>
          ) : null}
        </div>
      </PageHeader>

      <div className="container-page grid grid-cols-1 gap-x-10 gap-y-8 py-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr] lg:gap-y-5">
        <CourseProgress
          trackId={track.id}
          lessons={modules.flatMap((courseModule) => courseModule.lessons)}
          practiceHref={`/${locale}/practice`}
          labels={dict.course}
        />

        <ModuleList modules={modules} completedLabel={dict.lesson.completed} labels={dict.course} />

        <aside className="space-y-5 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-2 lg:self-start">
          {exams.length > 0 ? (
            <div className="rounded-2xl border border-border bg-surface p-5">
              <h2 className="text-sm font-bold">{dict.course.examsTitle}</h2>
              <p className="mt-1 text-xs leading-5 text-muted">{dict.course.examsText}</p>
              <ul className="mt-3 space-y-2">
                {exams.map((exam) => (
                  <li key={exam.id}>
                    <Link
                      href={`/${locale}/exams/${exam.id}`}
                      className="flex items-center gap-3 rounded-xl border border-border px-3 py-2.5 text-sm transition-colors hover:border-primary"
                    >
                      <ExamBadge exam={exam.id} />
                      <span className="flex-1 font-semibold">{exam.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={`/${locale}/practice`}
                className="mt-4 flex items-center gap-2 text-sm font-bold text-link hover:underline"
              >
                <ListChecks className="size-4" />
                {dict.course.practice}
              </Link>
            </div>
          ) : null}

          {track.officialDocs.length > 0 ? (
            <div className="rounded-2xl border border-border bg-surface p-5">
              <h2 className="text-sm font-bold">{dict.course.officialDocs}</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {track.officialDocs.map((doc) => (
                  <li key={doc.url}>
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start gap-2 font-medium text-link hover:underline"
                    >
                      <ExternalLink className="mt-0.5 size-3.5 shrink-0" />
                      {doc.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
      </div>
    </>
  )
}
