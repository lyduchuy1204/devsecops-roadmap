import { BookOpen, Clock, ExternalLink, ListChecks, ShieldCheck } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { CourseProgress, LessonCheck } from "@/components/lesson/Progress"
import { Badge, ExamBadge } from "@/components/ui/Badge"
import { PageHeader } from "@/components/ui/PageHeader"
import { getExams, getTrack, getTracks, lessonPath } from "@/lib/content"
import { format, getDictionary } from "@/lib/dictionary"
import { isLocale } from "@/lib/i18n"
import { pageMetadata } from "@/lib/metadata"

type Props = PageProps<"/[locale]/learn/[track]">

export const instant = false

export function generateStaticParams() {
  return getTracks().map((track) => ({ track: track.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, track: trackId } = await params
  const track = getTrack(trackId)
  if (!isLocale(locale) || !track) return {}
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
  const hours = Math.max(1, Math.round(track.minutes / 60))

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
            {format(dict.course.duration, { hours })}
          </Badge>
          {track.version ? (
            <Badge tone="accent">
              <ShieldCheck className="size-3.5" />
              {format(dict.course.version, { version: track.version })}
            </Badge>
          ) : null}
        </div>
      </PageHeader>

      <div className="container-page grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="course-content">
          <h2 id="course-content" className="text-2xl font-extrabold tracking-tight">
            {dict.course.content}
          </h2>

          <ol className="mt-6 space-y-5">
            {track.modules.map((courseModule) => (
              <li
                key={courseModule.slug}
                id={courseModule.slug}
                className="overflow-hidden rounded-2xl border border-border bg-surface"
              >
                <div className="border-b border-border bg-bg-soft px-5 py-4">
                  <p className="font-mono text-xs font-bold tracking-wide text-muted uppercase">
                    {dict.course.module} {String(courseModule.number).padStart(2, "0")}
                  </p>
                  <h3 className="mt-0.5 text-lg font-bold tracking-tight">{courseModule.title[locale]}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted">{courseModule.description[locale]}</p>
                </div>
                <ol className="divide-y divide-border">
                  {courseModule.lessons.map((lesson) => (
                    <li key={lesson.id}>
                      <Link
                        href={`/${locale}${lessonPath(lesson)}`}
                        className="flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-bg-soft"
                      >
                        <LessonCheck lessonId={lesson.id} className="mt-1" />
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold">{lesson.title[locale]}</span>
                          <span className="mt-0.5 line-clamp-2 block text-sm leading-6 text-muted">
                            {lesson.description[locale]}
                          </span>
                        </span>
                        <span className="mt-0.5 flex shrink-0 flex-col items-end gap-1.5">
                          <span className="text-xs font-medium text-muted">
                            {format(dict.course.minutes, { minutes: lesson.minutes })}
                          </span>
                          <span className="flex gap-1">
                            {lesson.exams.map((exam) => (
                              <ExamBadge key={exam} exam={exam} />
                            ))}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ol>
        </section>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <CourseProgress
            trackId={track.id}
            lessons={track.lessons.map((lesson) => ({
              id: lesson.id,
              href: `/${locale}${lessonPath(lesson)}`,
              title: lesson.title[locale],
            }))}
            labels={dict.course}
          />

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
