import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { TrackCard } from "@/components/home/TrackCard"
import { ButtonLink } from "@/components/ui/Button"
import { PageHeader } from "@/components/ui/PageHeader"
import { siteConfig } from "@/config/site"
import { getRoadmap } from "@/lib/content"
import { getDictionary } from "@/lib/dictionary"
import { format } from "@/lib/format"
import { isLocale } from "@/lib/i18n"
import { pageMetadata } from "@/lib/metadata"

export async function generateMetadata({ params }: PageProps<"/[locale]/roadmap">): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const dict = getDictionary(locale)
  return pageMetadata({ locale, path: "/roadmap", title: dict.roadmap.title, description: dict.roadmap.subtitle })
}

export default async function RoadmapPage({ params }: PageProps<"/[locale]/roadmap">) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const dict = getDictionary(locale)
  const roadmap = getRoadmap()

  return (
    <>
      <PageHeader title={dict.roadmap.title} subtitle={dict.roadmap.subtitle} />

      <div className="container-page py-12">
        <ol className="relative space-y-12 border-l-2 border-border pl-6 sm:pl-10">
          {roadmap.stages.map((stage, index) => (
            <li key={stage.id} className="relative">
              <span
                className="absolute top-0 -left-[2.3rem] grid size-8 place-items-center rounded-full bg-primary font-mono text-sm font-bold text-primary-fg sm:-left-[3.3rem]"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <p className="text-xs font-bold tracking-widest text-muted uppercase">
                {format(dict.roadmap.stage, { number: index + 1 })}
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight">{stage.title[locale]}</h2>
              <p className="mt-2 max-w-3xl leading-7 text-muted">{stage.description[locale]}</p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {stage.tracks.map((track) => {
                  const available = track.status === "available"
                  return (
                    <TrackCard
                      key={track.id}
                      title={track.title}
                      summary={track.summary[locale]}
                      topics={track.topics}
                      available={available}
                      statusLabel={available ? dict.roadmap.available : dict.roadmap.planned}
                      href={available ? `/${locale}/learn/${track.id}` : `/${locale}/contribute`}
                      actionLabel={available ? dict.roadmap.open : dict.roadmap.help}
                    />
                  )
                })}
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-16 rounded-2xl border border-border bg-bg-soft p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
          <div>
            <h2 className="text-lg font-bold">{dict.roadmap.proposeTitle}</h2>
            <p className="mt-1 text-sm leading-6 text-muted">{dict.roadmap.proposeText}</p>
          </div>
          <ButtonLink href={`${siteConfig.repoUrl}/issues/new/choose`} className="mt-4 shrink-0 sm:mt-0">
            {dict.roadmap.proposeCta}
          </ButtonLink>
        </div>
      </div>
    </>
  )
}
