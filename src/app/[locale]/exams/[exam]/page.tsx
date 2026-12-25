import { ArrowRight, BookOpen, ExternalLink, ListChecks } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { LessonsDone } from "@/components/course/LessonsDone"
import { LastScore } from "@/components/mock-exam/LastScore"
import { ButtonLink } from "@/components/ui/Button"
import { PageHeader } from "@/components/ui/PageHeader"
import { getExam, getExams, getMockExams, getTrack, lessonPath, mockExamPath } from "@/lib/content"
import { getDictionary } from "@/lib/dictionary"
import { format } from "@/lib/format"
import { isLocale } from "@/lib/i18n"
import { notFoundMetadata, pageMetadata } from "@/lib/metadata"

type Props = PageProps<"/[locale]/exams/[exam]">

export const instant = false

export function generateStaticParams() {
  return getExams().map((exam) => ({ exam: exam.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, exam: examId } = await params
  const exam = getExam(examId)
  if (!isLocale(locale) || !exam) return notFoundMetadata(locale)
  return pageMetadata({
    locale,
    path: `/exams/${exam.id}`,
    title: `${exam.shortName} · ${exam.name}`,
    description: exam.summary[locale],
  })
}

export default async function ExamPage({ params }: Props) {
  const { locale, exam: examId } = await params
  const exam = getExam(examId)
  if (!isLocale(locale) || !exam) notFound()

  const dict = getDictionary(locale)
  const track = getTrack(exam.trackId)
  const lessonsByRef = new Map(track?.lessons.map((lesson) => [lesson.ref, lesson]) ?? [])
  const competencies = exam.domains.flatMap((domain) => domain.competencies)
  const covered = competencies.filter((item) => item.lessons.some((ref) => lessonsByRef.has(ref))).length

  const mocks = getMockExams(exam)
  const guides = exam.guides.map((ref) => lessonsByRef.get(ref)).filter((lesson) => lesson !== undefined)

  const facts = [
    { label: dict.exams.duration, value: format(dict.exams.durationValue, { minutes: exam.facts.durationMinutes }) },
    { label: dict.exams.passingScore, value: `${exam.facts.passingScore}%` },
    { label: dict.exams.format, value: exam.facts.format[locale] },
    ...(exam.facts.kubernetesVersion ? [{ label: dict.exams.version, value: exam.facts.kubernetesVersion }] : []),
  ]

  return (
    <>
      <PageHeader label={exam.shortName} title={exam.name} subtitle={exam.summary[locale]}>
        <dl className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label} className="rounded-xl border border-border bg-surface px-4 py-3">
              <dt className="text-xs font-bold tracking-wide text-muted uppercase">{fact.label}</dt>
              <dd className="mt-1 text-sm leading-6 font-semibold">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </PageHeader>

      <div className="container-page grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0 space-y-12">
          {mocks.length > 0 ? (
            <section aria-labelledby="mock-exams">
              <h2 id="mock-exams" className="text-2xl font-extrabold tracking-tight">
                {dict.mock.title}
              </h2>
              <p className="mt-2 leading-7 text-muted">{dict.mock.subtitle}</p>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {mocks.map((mock) => (
                  <li key={mock.id}>
                    <Link
                      href={`/${locale}${mockExamPath(mock)}`}
                      className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-5 transition-shadow hover:shadow-card"
                    >
                      <h3 className="text-lg font-bold tracking-tight">{mock.title[locale]}</h3>
                      <p className="mt-1.5 text-sm leading-6 text-muted">{mock.description[locale]}</p>
                      <LastScore
                        id={`${exam.id}-${mock.id}`}
                        labels={{ lastScore: dict.mock.lastScore, running: dict.mock.running }}
                      />
                      <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-bold text-link group-hover:underline">
                        {dict.mock.open}
                        <ArrowRight className="size-4" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section aria-labelledby="domains">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="domains" className="text-2xl font-extrabold tracking-tight">
                {dict.exams.domains}
              </h2>
              <p className="text-sm font-semibold text-muted">
                {format(dict.exams.coverage, { covered, total: competencies.length })}
              </p>
            </div>

            <div className="mt-6 space-y-5">
              {exam.domains.map((domain) => (
                <section key={domain.id} className="overflow-hidden rounded-2xl border border-border bg-surface">
                  <header className="border-b border-border bg-bg-soft px-5 py-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-bold tracking-tight">{domain.name[locale]}</h3>
                        <LessonsDone
                          lessonIds={[...new Set(domain.competencies.flatMap((item) => item.lessons))].flatMap(
                            (ref) => lessonsByRef.get(ref)?.id ?? [],
                          )}
                          label={dict.exams.lessonsDone}
                        />
                      </div>
                      <span className="shrink-0 rounded-lg bg-accent px-2.5 py-1 text-sm font-extrabold text-accent-fg">
                        {domain.weight}%
                      </span>
                    </div>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-border" aria-hidden="true">
                      <div className="h-full rounded-full bg-accent" style={{ width: `${domain.weight}%` }} />
                    </div>
                  </header>
                  <ul className="divide-y divide-border">
                    {domain.competencies.map((competency) => {
                      const lessons = competency.lessons
                        .map((ref) => lessonsByRef.get(ref))
                        .filter((lesson) => lesson !== undefined)
                      return (
                        <li key={competency.text.en} className="px-5 py-4">
                          <p className="font-semibold">{competency.text[locale]}</p>
                          {lessons.length > 0 ? (
                            <ul className="mt-2 flex flex-wrap gap-1.5">
                              {lessons.map((lesson) => (
                                <li key={lesson.id}>
                                  <Link
                                    href={`/${locale}${lessonPath(lesson)}`}
                                    className="inline-block rounded-lg border border-border bg-bg-soft px-2.5 py-1 text-xs font-semibold transition-colors hover:border-primary"
                                  >
                                    {lesson.title[locale]}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="mt-1 text-xs text-muted">{dict.exams.planned}</p>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </section>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-border bg-surface p-5">
            <ButtonLink href={`/${locale}/practice?exam=${exam.id}`} className="w-full">
              <ListChecks className="size-4" />
              {format(dict.exams.practice, { exam: exam.shortName })}
            </ButtonLink>
            {guides.length > 0 ? (
              <>
                <h2 className="mt-5 text-sm font-bold">{format(dict.exams.guides, { exam: exam.shortName })}</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {guides.map((lesson) => (
                    <li key={lesson.id}>
                      <Link
                        href={`/${locale}${lessonPath(lesson)}`}
                        className="flex items-start gap-2 font-medium text-link hover:underline"
                      >
                        <BookOpen className="mt-0.5 size-3.5 shrink-0" />
                        {lesson.title[locale]}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
            <h2 className="mt-5 text-sm font-bold">{dict.exams.officialLinks}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {exam.links.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-2 font-medium text-link hover:underline"
                  >
                    <ExternalLink className="mt-0.5 size-3.5 shrink-0" />
                    {link.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-xs leading-5 text-muted">{dict.exams.disclaimer}</p>
        </aside>
      </div>
    </>
  )
}
