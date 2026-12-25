import { ArrowRight, Clock, Target } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { Badge, ExamBadge } from "@/components/ui/Badge"
import { PageHeader } from "@/components/ui/PageHeader"
import { getExams } from "@/lib/content"
import { getDictionary } from "@/lib/dictionary"
import { format } from "@/lib/format"
import { isLocale } from "@/lib/i18n"
import { pageMetadata } from "@/lib/metadata"

export async function generateMetadata({ params }: PageProps<"/[locale]/exams">): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const dict = getDictionary(locale)
  return pageMetadata({ locale, path: "/exams", title: dict.exams.title, description: dict.exams.subtitle })
}

export default async function ExamsPage({ params }: PageProps<"/[locale]/exams">) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const dict = getDictionary(locale)
  const exams = getExams()

  return (
    <>
      <PageHeader title={dict.exams.title} subtitle={dict.exams.subtitle} />
      <div className="container-page py-12">
        <div className="grid gap-5 md:grid-cols-2">
          {exams.map((exam) => (
            <Link
              key={exam.id}
              href={`/${locale}/exams/${exam.id}`}
              className="group flex flex-col items-start rounded-2xl border border-border bg-surface p-6 transition-shadow hover:shadow-card"
            >
              <ExamBadge exam={exam.id} />
              <h2 className="mt-3 text-xl font-bold tracking-tight">{exam.name}</h2>
              <p className="mt-2 text-sm leading-6 text-muted">{exam.summary[locale]}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge>
                  <Clock className="size-3.5" />
                  {format(dict.exams.durationValue, { minutes: exam.facts.durationMinutes })}
                </Badge>
                <Badge>
                  <Target className="size-3.5" />
                  {dict.exams.passingScore}: {exam.facts.passingScore}%
                </Badge>
                <Badge>{format(dict.exams.domainCount, { count: exam.domains.length })}</Badge>
              </div>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-bold text-link group-hover:underline">
                {dict.exams.view}
                <ArrowRight className="size-4" />
              </span>
            </Link>
          ))}
        </div>
        <p className="mt-10 max-w-3xl text-sm leading-6 text-muted">{dict.exams.disclaimer}</p>
      </div>
    </>
  )
}
