import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { MockExamRunner } from "@/components/mock-exam/MockExamRunner"
import { Badge } from "@/components/ui/Badge"
import { PageHeader } from "@/components/ui/PageHeader"
import {
  getExam,
  getExams,
  getMockExams,
  getTaskSource,
  getTrack,
  lessonPath,
  mockExamPath,
  type Exam,
  type MockTask,
} from "@/lib/content"
import { getDictionary } from "@/lib/dictionary"
import { format } from "@/lib/format"
import { isLocale, type Locale } from "@/lib/i18n"
import { renderMdx } from "@/lib/mdx"
import { notFoundMetadata, pageMetadata } from "@/lib/metadata"
import type { MockTaskInfo } from "@/lib/mock-exam"

type Props = PageProps<"/[locale]/exams/[exam]/[mock]">

export const instant = false

export function generateStaticParams() {
  return getExams().flatMap((exam) => getMockExams(exam).map((mock) => ({ exam: exam.id, mock: mock.id })))
}

function findMock(examId: string, mockId: string) {
  const exam = getExam(examId)
  const mock = exam && getMockExams(exam).find((item) => item.id === mockId)
  return exam && mock ? { exam, mock } : null
}

function toTaskInfo(task: MockTask, exam: Exam, locale: Locale): MockTaskInfo {
  const lessons = getTrack(exam.trackId)?.lessons.filter((lesson) => task.lessons.includes(lesson.ref)) ?? []
  return {
    number: task.number,
    title: task.title[locale],
    domain: exam.domains.find((domain) => domain.id === task.domain)?.name[locale] ?? task.domain,
    points: task.points,
    minutes: task.minutes,
    cluster: task.cluster,
    lessons: lessons.map((lesson) => ({ title: lesson.title[locale], href: `/${locale}${lessonPath(lesson)}` })),
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, exam: examId, mock: mockId } = await params
  const found = findMock(examId, mockId)
  if (!isLocale(locale) || !found) return notFoundMetadata(locale)
  return pageMetadata({
    locale,
    path: mockExamPath(found.mock),
    title: found.mock.title[locale],
    description: found.mock.description[locale],
  })
}

export default async function MockExamPage({ params }: Props) {
  const { locale, exam: examId, mock: mockId } = await params
  const found = findMock(examId, mockId)
  if (!isLocale(locale) || !found) notFound()

  const { exam, mock } = found
  const dict = getDictionary(locale)
  const tasks = mock.tasks.map((task) => toTaskInfo(task, exam, locale))
  const panels = await Promise.all(mock.tasks.map((task) => renderMdx(getTaskSource(task, locale), locale, {})))
  const points = tasks.reduce((sum, task) => sum + task.points, 0)

  return (
    <MockExamRunner
      mock={{
        id: `${exam.id}-${mock.id}`,
        examId: exam.id,
        mockId: mock.id,
        title: mock.title[locale],
        durationMinutes: exam.facts.durationMinutes,
        passingScore: exam.facts.passingScore,
        tasks,
      }}
      labels={{ mock: dict.mock, lesson: { copy: dict.lesson.copy, copied: dict.lesson.copied } }}
      header={
        <PageHeader title={mock.title[locale]} subtitle={mock.description[locale]}>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Badge>{format(dict.mock.taskCount, { count: tasks.length })}</Badge>
            <Badge>{format(dict.exams.durationValue, { minutes: exam.facts.durationMinutes })}</Badge>
            <Badge>{format(dict.mock.points, { points })}</Badge>
            <Badge>
              {dict.exams.passingScore}: {exam.facts.passingScore}%
            </Badge>
            <Link href={`/${locale}/exams/${exam.id}`} className="ml-1 text-sm font-semibold text-link hover:underline">
              {format(dict.mock.backToExam, { exam: exam.shortName })}
            </Link>
          </div>
        </PageHeader>
      }
      tasks={panels}
    />
  )
}
