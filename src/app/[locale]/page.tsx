import { ArrowRight } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { CourseCard } from "@/components/course/CourseCard"
import { ContinueLearning } from "@/components/home/ContinueLearning"
import { CourseCatalog } from "@/components/home/CourseCatalog"
import { ExamCard } from "@/components/home/ExamCard"
import { StageMap } from "@/components/home/StageMap"
import { ButtonLink } from "@/components/ui/Button"
import { siteConfig } from "@/config/site"
import { getExams, getMockExams } from "@/lib/content"
import { countQuestions, getOpenTracks, getStages } from "@/lib/courses"
import { getDictionary } from "@/lib/dictionary"
import { format } from "@/lib/format"
import { isLocale } from "@/lib/i18n"
import { pageMetadata } from "@/lib/metadata"

const CATALOG_ID = "courses"

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const dict = getDictionary(locale)
  return {
    ...pageMetadata({ locale, path: "", title: dict.site.tagline, description: dict.site.description }),
    title: { absolute: `${siteConfig.name} · ${dict.site.tagline}` },
  }
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const dict = getDictionary(locale)
  const stages = getStages()
  const openTracks = getOpenTracks()
  const courses = stages.flatMap((stage) => stage.courses.map((course) => ({ course, stageId: stage.id })))
  const openFirst = [...courses.filter(({ course }) => course.track), ...courses.filter(({ course }) => !course.track)]

  const stats = [
    { value: openTracks.length, label: dict.home.statOpen },
    { value: courses.length - openTracks.length, label: dict.home.statPlanned },
    { value: openTracks.flatMap((track) => track.lessons).length, label: dict.home.statLessons },
    { value: countQuestions(openTracks), label: dict.home.statQuestions },
  ]

  const exams = getExams().map((exam) => {
    const mocks = getMockExams(exam)
    const tasks = mocks.flatMap((mock) => mock.tasks).length
    return {
      id: exam.id,
      href: `/${locale}/exams/${exam.id}`,
      shortName: exam.shortName,
      name: exam.name,
      rules: format(dict.home.examRules, { minutes: exam.facts.durationMinutes, score: exam.facts.passingScore }),
      mocks: tasks > 0 ? format(dict.home.examMocks, { count: mocks.length, tasks }) : null,
      questions: format(dict.home.examQuestions, { count: countQuestions(openTracks, exam.id) }),
    }
  })

  return (
    <>
      <section className="border-b border-border bg-bg-soft">
        <div className="container-page grid items-center gap-x-14 py-12 lg:grid-cols-[1fr_1.1fr] lg:py-10">
          <div>
            <h1 className="text-4xl leading-[1.12] font-extrabold tracking-tight text-balance sm:text-5xl">
              {dict.home.title}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-muted">{dict.home.subtitle}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href={`#${CATALOG_ID}`} className="px-5 py-3">
                {dict.home.browse}
              </ButtonLink>
              <ButtonLink href={`/${locale}/roadmap`} variant="outline" className="px-5 py-3">
                {dict.home.viewRoadmap}
              </ButtonLink>
            </div>
            <dl className="mt-9 grid grid-cols-2 gap-x-8 gap-y-4 sm:flex">
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col">
                  <dt className="order-2 text-xs leading-5 text-muted">{stat.label}</dt>
                  <dd className="text-2xl font-extrabold">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <StageMap
            label={dict.home.stages}
            stages={stages.map((stage) => ({
              id: stage.id,
              title: stage.title[locale],
              href: `/${locale}/roadmap#${stage.id}`,
              courseId: (stage.courses.find((course) => course.track) ?? stage.courses[0]).id,
            }))}
            className="hidden lg:block"
          />
        </div>
      </section>

      <ContinueLearning
        locale={locale}
        courses={openTracks.map((track) => ({
          id: track.id,
          title: track.title[locale],
          lessons: track.lessons.map((lesson) => ({ id: lesson.id, title: lesson.title[locale] })),
        }))}
        labels={{
          title: dict.home.continueTitle,
          next: dict.home.nextLesson,
          progress: dict.course.progressValue,
        }}
      />

      <section id={CATALOG_ID} aria-labelledby="catalog-title" className="container-page py-12">
        <h2 id="catalog-title" className="text-3xl font-extrabold tracking-tight">
          {dict.home.catalogTitle}
        </h2>
        <p className="mt-2 mb-4 max-w-2xl leading-7 text-muted">{dict.home.catalogText}</p>
        <CourseCatalog
          stages={stages.map((stage) => ({ id: stage.id, title: stage.title[locale] }))}
          items={openFirst.map(({ course, stageId }) => ({
            id: course.id,
            stageId,
            card: <CourseCard course={course} locale={locale} dict={dict} />,
          }))}
          labels={{
            topics: dict.home.topics,
            all: dict.home.allTopics,
            previous: dict.home.previousCourses,
            next: dict.home.nextCourses,
          }}
        />
        <Link
          href={`/${locale}/roadmap`}
          className="mt-8 inline-flex items-center gap-1.5 text-sm font-bold text-link hover:underline"
        >
          {format(dict.home.allOnRoadmap, { count: courses.length })}
          <ArrowRight className="size-4" />
        </Link>
      </section>

      <section aria-labelledby="exams-title" className="on-navy bg-navy text-white">
        <div className="container-page grid gap-10 py-14 lg:grid-cols-[1fr_2fr] lg:gap-14">
          <div>
            <h2 id="exams-title" className="text-3xl font-extrabold tracking-tight text-balance">
              {dict.home.examsTitle}
            </h2>
            <p className="mt-4 leading-7 text-white/80">{dict.home.examsText}</p>
            <ButtonLink href={`/${locale}/exams`} variant="accent" className="mt-6">
              {dict.home.examsCta}
            </ButtonLink>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2">
            {exams.map(({ id, ...exam }) => (
              <li key={id}>
                <ExamCard {...exam} action={dict.exams.view} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="how-title" className="container-page grid gap-8 py-16 lg:grid-cols-[1fr_2fr] lg:gap-14">
        <h2 id="how-title" className="text-3xl font-extrabold tracking-tight text-balance">
          {dict.home.howTitle}
        </h2>
        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {dict.home.how.map((item) => (
            <div key={item.title} className="border-t-2 border-accent pt-4">
              <dt className="font-bold">{item.title}</dt>
              <dd className="mt-1.5 text-sm leading-6 text-muted">{item.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="community-title" className="container-page">
        <div className="grid gap-6 rounded-3xl bg-accent-soft p-8 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-14">
          <div>
            <h2 id="community-title" className="text-2xl font-extrabold tracking-tight">
              {dict.home.communityTitle}
            </h2>
            <p className="mt-2 max-w-3xl leading-7 text-muted">{dict.home.communityText}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={`/${locale}/contribute`}>{dict.home.communityCta}</ButtonLink>
            <ButtonLink href={siteConfig.repoUrl} variant="outline">
              {dict.home.communityRepo}
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  )
}
