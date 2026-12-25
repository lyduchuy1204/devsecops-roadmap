import { FilePenLine, FolderPlus, Languages, ListPlus } from "lucide-react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ButtonLink } from "@/components/ui/Button"
import { PageHeader } from "@/components/ui/PageHeader"
import { siteConfig } from "@/config/site"
import { getDictionary } from "@/lib/dictionary"
import { isLocale } from "@/lib/i18n"
import { pageMetadata } from "@/lib/metadata"

const wayIcons = [FilePenLine, Languages, ListPlus, FolderPlus]

export async function generateMetadata({ params }: PageProps<"/[locale]/contribute">): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const dict = getDictionary(locale)
  return pageMetadata({
    locale,
    path: "/contribute",
    title: dict.contribute.title,
    description: dict.contribute.subtitle,
  })
}

export default async function ContributePage({ params }: PageProps<"/[locale]/contribute">) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const dict = getDictionary(locale)
  const guideUrl = `${siteConfig.repoUrl}/blob/${siteConfig.repoBranch}/docs/CONTENT_GUIDE.md`

  return (
    <>
      <PageHeader title={dict.contribute.title} subtitle={dict.contribute.subtitle} />

      <div className="container-page space-y-14 py-12">
        <section aria-labelledby="ways">
          <h2 id="ways" className="text-2xl font-extrabold tracking-tight">
            {dict.contribute.waysTitle}
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {dict.contribute.ways.map((way, index) => {
              const Icon = wayIcons[index % wayIcons.length]
              return (
                <li key={way.title} className="flex gap-4 rounded-2xl border border-border bg-surface p-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft">
                    <Icon className="size-5 text-link" />
                  </span>
                  <div>
                    <h3 className="font-bold">{way.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted">{way.text}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>

        <div className="grid gap-10 lg:grid-cols-2">
          <section aria-labelledby="steps">
            <h2 id="steps" className="text-2xl font-extrabold tracking-tight">
              {dict.contribute.stepsTitle}
            </h2>
            <ol className="mt-6 space-y-3">
              {dict.contribute.steps.map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary font-mono text-xs font-bold text-primary-fg">
                    {index + 1}
                  </span>
                  <span className="leading-7">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="rules">
            <h2 id="rules" className="text-2xl font-extrabold tracking-tight">
              {dict.contribute.rulesTitle}
            </h2>
            <ul className="mt-6 space-y-3">
              {dict.contribute.rules.map((rule) => (
                <li key={rule} className="flex gap-3 leading-7">
                  <span className="mt-3 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  {rule}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="flex flex-wrap gap-3">
          <ButtonLink href={guideUrl}>{dict.contribute.guideCta}</ButtonLink>
          <ButtonLink href={siteConfig.repoUrl} variant="outline">
            {dict.contribute.repoCta}
          </ButtonLink>
          <ButtonLink href={`${siteConfig.repoUrl}/issues/new/choose`} variant="outline">
            {dict.contribute.issueCta}
          </ButtonLink>
        </div>
      </div>
    </>
  )
}
