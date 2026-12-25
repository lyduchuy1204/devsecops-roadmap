import { Info } from "lucide-react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import { PracticeFromUrl } from "@/components/practice/PracticeFromUrl"
import { PracticeRunner } from "@/components/practice/PracticeRunner"
import { PageHeader } from "@/components/ui/PageHeader"
import { getExams, getTrackQuestions, getTracks } from "@/lib/content"
import { getDictionary } from "@/lib/dictionary"
import { isLocale } from "@/lib/i18n"
import { pageMetadata } from "@/lib/metadata"
import { toQuizItem } from "@/lib/quiz"

export async function generateMetadata({ params }: PageProps<"/[locale]/practice">): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const dict = getDictionary(locale)
  return pageMetadata({ locale, path: "/practice", title: dict.practice.title, description: dict.practice.subtitle })
}

export default async function PracticePage({ params }: PageProps<"/[locale]/practice">) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const dict = getDictionary(locale)
  const tracks = getTracks()

  const runnerProps = {
    items: tracks.flatMap((track) => getTrackQuestions(track)).map((question) => toQuizItem(question, locale)),
    exams: getExams().map((exam) => ({ value: exam.id, label: `${exam.shortName} · ${exam.name}` })),
    modules: tracks.flatMap((track) =>
      track.modules.map((courseModule) => ({
        value: courseModule.slug,
        label: `${String(courseModule.number).padStart(2, "0")} · ${courseModule.title[locale]}`,
      })),
    ),
    labels: dict.practice,
    quizLabels: dict.quiz,
  }

  return (
    <>
      <PageHeader title={dict.practice.title} subtitle={dict.practice.subtitle} />
      <div className="container-page max-w-3xl py-10">
        <Suspense fallback={<PracticeRunner {...runnerProps} />}>
          <PracticeFromUrl {...runnerProps} />
        </Suspense>
        <p className="mt-6 flex items-start gap-2 text-sm leading-6 text-muted">
          <Info className="mt-1 size-4 shrink-0" />
          {dict.practice.note}
        </p>
      </div>
    </>
  )
}
