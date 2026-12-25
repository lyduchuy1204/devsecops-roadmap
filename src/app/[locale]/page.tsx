import { ArrowRight, BookOpen, FlaskConical, ListChecks, ScrollText } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { ClusterDiagram } from "@/components/home/ClusterDiagram"
import { TrackCard } from "@/components/home/TrackCard"
import { ExamBadge } from "@/components/ui/Badge"
import { ButtonLink } from "@/components/ui/Button"
import { siteConfig } from "@/config/site"
import { getExams, getRoadmap, getTrack, getTrackQuestions } from "@/lib/content"
import { getDictionary } from "@/lib/dictionary"
import { format } from "@/lib/format"
import { isLocale, locales } from "@/lib/i18n"
import { pageMetadata } from "@/lib/metadata"

const FEATURED_TRACKS = 6
const stepIcons = [BookOpen, FlaskConical, ListChecks, ScrollText]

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
  const roadmap = getRoadmap()
  const kubernetes = getTrack("kubernetes")
  const exams = getExams().filter((exam) => exam.trackId === "kubernetes")
  const allTracks = roadmap.stages.flatMap((stage) => stage.tracks)
  const tracks = [
    ...allTracks.filter((track) => track.status === "available"),
    ...allTracks.filter((track) => track.status === "planned"),
  ].slice(0, FEATURED_TRACKS)

  const stats = kubernetes
    ? [
        { value: kubernetes.lessons.length, label: dict.home.statLessons },
        { value: kubernetes.modules.length, label: dict.home.statModules },
        { value: getTrackQuestions(kubernetes).length, label: dict.home.statQuestions },
        { value: locales.length, label: dict.home.statLanguages },
      ]
    : []

  return (
    <>
      <section className="relative on-navy overflow-hidden bg-navy text-white">
        <div className="hero-grid absolute inset-0" aria-hidden="true" />
        <div className="container-page relative grid items-center gap-12 py-16 lg:grid-cols-[1.05fr_1fr] lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold">
              <span className="size-1.5 rounded-full bg-gold" />
              {dict.home.badge}
            </p>
            <h1 className="mt-5 text-4xl leading-[1.12] font-extrabold tracking-tight text-balance sm:text-5xl">
              {dict.home.title}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-white/80">{dict.home.subtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={`/${locale}/learn/kubernetes`} variant="accent" className="px-5 py-3">
                {dict.home.start}
                <ArrowRight className="size-4" />
              </ButtonLink>
              <Link
                href={`/${locale}/roadmap`}
                className="inline-flex items-center justify-center rounded-lg border border-white/50 px-5 py-3 text-sm font-semibold transition-colors hover:bg-white/10"
              >
                {dict.home.viewRoadmap}
              </Link>
            </div>

            {stats.length > 0 ? (
              <dl className="mt-12 grid max-w-lg grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
                {stats.map((stat) => (
                  <div key={stat.label} className="flex flex-col">
                    <dt className="order-2 mt-1 text-xs leading-4 text-white/70">{stat.label}</dt>
                    <dd className="text-2xl font-extrabold text-gold sm:text-3xl">{stat.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>

          <ClusterDiagram label={dict.home.diagram} className="mx-auto hidden w-full max-w-xl sm:block" />
        </div>
      </section>

      {kubernetes ? (
        <section className="container-page py-16">
          <div className="grid gap-8 rounded-3xl border border-border bg-bg-soft p-6 sm:p-10 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <p className="text-xs font-bold tracking-widest text-muted uppercase">{dict.home.featuredLabel}</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight">{dict.home.featuredTitle}</h2>
              <p className="mt-4 leading-7 text-muted">{dict.home.featuredText}</p>
              <div className="mt-5 flex flex-wrap items-center gap-2 text-sm font-semibold">
                <span>{format(dict.course.moduleCount, { count: kubernetes.modules.length })}</span>
                <span className="text-muted">·</span>
                <span>{format(dict.course.lessonCount, { count: kubernetes.lessons.length })}</span>
                {exams.map((exam) => (
                  <ExamBadge key={exam.id} exam={exam.id} />
                ))}
              </div>
              <ButtonLink href={`/${locale}/learn/kubernetes`} className="mt-7">
                {dict.home.featuredCta}
                <ArrowRight className="size-4" />
              </ButtonLink>
            </div>

            <ol className="grid gap-2 sm:grid-cols-2">
              {kubernetes.modules.map((courseModule) => (
                <li key={courseModule.slug}>
                  <Link
                    href={`/${locale}/learn/kubernetes#${courseModule.slug}`}
                    className="flex h-full items-center gap-3 rounded-xl border border-border bg-surface px-3.5 py-3 text-sm font-semibold transition-colors hover:border-primary"
                  >
                    <span className="font-mono text-xs text-muted">{String(courseModule.number).padStart(2, "0")}</span>
                    <span className="flex-1">{courseModule.title[locale]}</span>
                    <span className="text-xs font-medium text-muted">{courseModule.lessons.length}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      <section className="container-page py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">{dict.home.tracksTitle}</h2>
            <p className="mt-2 max-w-2xl leading-7 text-muted">{dict.home.tracksSubtitle}</p>
          </div>
          <Link
            href={`/${locale}/roadmap`}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-link hover:underline"
          >
            {dict.home.tracksCta}
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tracks.map((track) => {
            const available = track.status === "available"
            return (
              <TrackCard
                key={track.id}
                title={track.title}
                summary={track.summary[locale]}
                topics={track.topics.slice(0, 5)}
                available={available}
                statusLabel={available ? dict.roadmap.available : dict.roadmap.planned}
                href={available ? `/${locale}/learn/${track.id}` : `/${locale}/contribute`}
                actionLabel={available ? dict.roadmap.open : dict.roadmap.help}
              />
            )
          })}
        </div>
      </section>

      <section className="container-page py-16">
        <h2 className="text-3xl font-extrabold tracking-tight">{dict.home.howTitle}</h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {dict.home.how.map((step, index) => {
            const Icon = stepIcons[index % stepIcons.length]
            return (
              <li key={step.title} className="rounded-2xl border border-border bg-surface p-5">
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-xl bg-primary-soft">
                    <Icon className="size-5 text-link" />
                  </span>
                  <span className="font-mono text-sm font-bold text-muted">0{index + 1}</span>
                </div>
                <h3 className="mt-4 font-bold">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-muted">{step.text}</p>
              </li>
            )
          })}
        </ol>
      </section>

      <section className="container-page">
        <div className="relative on-navy overflow-hidden rounded-3xl bg-navy px-6 py-12 text-white sm:px-12">
          <div className="hero-grid absolute inset-0" aria-hidden="true" />
          <div className="relative max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-tight">{dict.home.communityTitle}</h2>
            <p className="mt-3 leading-7 text-white/80">{dict.home.communityText}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href={`/${locale}/contribute`} variant="accent">
                {dict.home.communityCta}
              </ButtonLink>
              <a
                href={siteConfig.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-lg border border-white/50 px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-white/10"
              >
                {dict.home.communityRepo}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
