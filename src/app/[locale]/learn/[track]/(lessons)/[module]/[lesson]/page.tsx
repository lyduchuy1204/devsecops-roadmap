import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight, Clock, ExternalLink, Pencil } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { CompleteLesson } from "@/components/lesson/CompleteLesson"
import { LessonQuiz } from "@/components/lesson/LessonQuiz"
import { Toc } from "@/components/lesson/Toc"
import { ExamBadge } from "@/components/ui/Badge"
import { editUrl } from "@/config/site"
import {
  findLesson,
  getLessonQuestions,
  getLessonSource,
  getNeighbors,
  getTrack,
  getTracks,
  lessonPath,
  type Lesson,
} from "@/lib/content"
import { loadDiagrams } from "@/lib/diagram/load"
import { getDictionary } from "@/lib/dictionary"
import { format } from "@/lib/format"
import { isLocale, type Locale } from "@/lib/i18n"
import { renderMdx } from "@/lib/mdx"
import { notFoundMetadata, pageMetadata } from "@/lib/metadata"
import { toQuizItem } from "@/lib/quiz"
import { extractToc } from "@/lib/toc"

type Props = PageProps<"/[locale]/learn/[track]/[module]/[lesson]">

export const instant = false

export function generateStaticParams() {
  return getTracks().flatMap((track) =>
    track.lessons.map((lesson) => ({ track: track.id, module: lesson.moduleSlug, lesson: lesson.slug })),
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, track: trackId, module: moduleSlug, lesson: lessonSlug } = await params
  const track = getTrack(trackId)
  const lesson = track ? findLesson(track, moduleSlug, lessonSlug) : null
  if (!isLocale(locale) || !track || !lesson) return notFoundMetadata(locale)

  return pageMetadata({
    locale,
    path: lessonPath(lesson),
    title: `${lesson.title[locale]} · ${track.title[locale]}`,
    description: lesson.description[locale],
  })
}

type NeighborLinkProps = {
  lesson: Lesson
  locale: Locale
  label: string
  direction: "previous" | "next"
}

function NeighborLink({ lesson, locale, label, direction }: NeighborLinkProps) {
  const next = direction === "next"
  return (
    <Link
      href={`/${locale}${lessonPath(lesson)}`}
      prefetch
      className={`flex flex-col rounded-xl border border-border bg-surface px-4 py-3 transition-colors hover:border-primary ${
        next ? "items-end text-right sm:col-start-2" : "items-start"
      }`}
    >
      <span className="flex items-center gap-1 text-xs font-semibold text-muted">
        {next ? null : <ArrowLeft className="size-3.5" />}
        {label}
        {next ? <ArrowRight className="size-3.5" /> : null}
      </span>
      <span className="mt-0.5 font-bold">{lesson.title[locale]}</span>
    </Link>
  )
}

export default async function LessonPage({ params }: Props) {
  const { locale, track: trackId, module: moduleSlug, lesson: lessonSlug } = await params
  const track = getTrack(trackId)
  const lesson = track ? findLesson(track, moduleSlug, lessonSlug) : null
  if (!isLocale(locale) || !track || !lesson) notFound()

  const dict = getDictionary(locale)
  const source = getLessonSource(lesson, locale)
  const content = await renderMdx(source, locale, loadDiagrams(lesson.dir))
  const toc = extractToc(source)
  const { previous, next } = getNeighbors(track, lesson)
  const courseModule = track.modules.find((item) => item.slug === lesson.moduleSlug)
  const quiz = getLessonQuestions(track, lesson).map((question) => toQuizItem(question, locale))
  const nextLesson = next ? { href: `/${locale}${lessonPath(next)}`, title: next.title[locale] } : null

  return (
    <div className="min-w-0 xl:grid xl:grid-cols-[minmax(0,1fr)_13rem] xl:gap-10">
      <div className="min-w-0 pt-6 pb-8 lg:pt-8">
        <nav aria-label={dict.lesson.breadcrumb} className="flex flex-wrap items-center gap-1 text-sm text-muted">
          <Link href={`/${locale}/learn/${track.id}`} className="font-medium hover:text-fg hover:underline">
            {track.title[locale]}
          </Link>
          <ChevronRight className="size-3.5" />
          <Link
            href={`/${locale}/learn/${track.id}#${lesson.moduleSlug}`}
            className="font-medium hover:text-fg hover:underline"
          >
            {courseModule?.title[locale]}
          </Link>
        </nav>

        <article id="lesson" tabIndex={-1} className="outline-none">
          <header className="mt-3 border-b border-border pb-6">
            <h1 className="text-3xl leading-tight font-extrabold tracking-tight wrap-anywhere text-balance sm:text-4xl">
              {lesson.title[locale]}
            </h1>
            <p className="mt-3 text-lg leading-8 text-muted">{lesson.description[locale]}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted">
              <span className="flex items-center gap-1">
                <Clock className="size-3.5" />
                {format(dict.course.minutes, { minutes: lesson.minutes })}
              </span>
              {lesson.exams.map((exam) => (
                <Link key={exam} href={`/${locale}/exams/${exam}`} className="-my-1 rounded-md py-1">
                  <ExamBadge exam={exam} />
                </Link>
              ))}
            </div>
          </header>

          {toc.length > 0 ? (
            <details className="group mt-6 rounded-xl border border-border-control bg-surface xl:hidden">
              <summary className="flex h-12 cursor-pointer list-none items-center justify-between gap-2 rounded-xl px-4 text-sm font-bold [&::-webkit-details-marker]:hidden">
                {dict.lesson.onThisPage}
                <ChevronDown className="size-4 text-muted transition-transform group-open:rotate-180" />
              </summary>
              <div className="border-t border-border p-4">
                <Toc items={toc} title={dict.lesson.onThisPage} showTitle={false} />
              </div>
            </details>
          ) : null}

          <div className="prose-lesson mt-8">{content}</div>
        </article>

        <LessonQuiz items={quiz} title={dict.lesson.quizTitle} labels={dict.quiz} />

        <section aria-labelledby="references" className="mt-14 rounded-2xl border border-border bg-bg-soft p-5">
          <h2 id="references" className="text-lg font-bold">
            {dict.lesson.references}
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted">{dict.lesson.referencesNote}</p>
          <ul className="mt-3 space-y-2 text-sm">
            {lesson.references.map((reference) => (
              <li key={reference.url}>
                <a
                  href={reference.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2 font-semibold text-link hover:underline"
                >
                  <ExternalLink className="mt-0.5 size-3.5 shrink-0" />
                  <span>
                    {reference.title}
                    <span className="block text-xs font-normal break-all text-muted">{reference.url}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <CompleteLesson lessonId={lesson.id} next={nextLesson} labels={dict.lesson} />
          <a
            href={editUrl(`${lesson.dir}/${locale}.mdx`)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-10 items-center gap-1.5 rounded-lg text-sm font-semibold text-muted hover:text-fg hover:underline"
          >
            <Pencil className="size-3.5" />
            {dict.lesson.edit}
          </a>
        </div>

        <nav aria-label={dict.lesson.neighbors} className="mt-8 grid gap-3 sm:grid-cols-2">
          {previous ? (
            <NeighborLink lesson={previous} locale={locale} label={dict.lesson.previous} direction="previous" />
          ) : null}
          {next ? <NeighborLink lesson={next} locale={locale} label={dict.lesson.next} direction="next" /> : null}
        </nav>
      </div>

      <aside className="thin-scrollbar hidden xl:sticky xl:top-16 xl:block xl:h-[calc(100vh-4rem)] xl:overflow-y-auto xl:py-10">
        {toc.length > 0 ? <Toc items={toc} title={dict.lesson.onThisPage} /> : null}
      </aside>
    </div>
  )
}
