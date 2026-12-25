import Link from "next/link"

import { Logo } from "@/components/ui/Logo"
import { siteConfig } from "@/config/site"
import { getOpenTracks } from "@/lib/courses"
import type { Dictionary } from "@/lib/dictionary"
import type { Locale } from "@/lib/i18n"

const officialSources = [
  { title: "kubernetes.io", url: "https://kubernetes.io/docs/home/" },
  { title: "helm.sh", url: "https://helm.sh/docs/" },
  { title: "CNCF curriculum", url: "https://github.com/cncf/curriculum" },
]

type ExternalLinkProps = {
  href: string
  children: string
}

type Props = {
  locale: Locale
  dict: Dictionary
}

function ExternalLink({ href, children }: ExternalLinkProps) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="hover:text-fg hover:underline">
      {children}
    </a>
  )
}

export function Footer({ locale, dict }: Props) {
  const learn = [
    { href: `/${locale}/roadmap`, label: dict.nav.roadmap },
    ...getOpenTracks().map((track) => ({ href: `/${locale}/learn/${track.id}`, label: track.title[locale] })),
    { href: `/${locale}/exams`, label: dict.nav.exams },
    { href: `/${locale}/practice`, label: dict.nav.practice },
  ]

  return (
    <footer className="mt-24 border-t border-border bg-bg-soft">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5 font-bold">
            <Logo className="size-8" />
            {siteConfig.name}
          </div>
          <p className="mt-3 max-w-xs text-sm leading-6 text-muted">{dict.footer.about}</p>
        </div>

        <div>
          <h2 className="text-sm font-bold">{dict.footer.learn}</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {learn.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-fg hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold">{dict.footer.community}</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>
              <Link href={`/${locale}/contribute`} className="hover:text-fg hover:underline">
                {dict.nav.contribute}
              </Link>
            </li>
            <li>
              <ExternalLink href={siteConfig.repoUrl}>GitHub</ExternalLink>
            </li>
            <li>
              <ExternalLink href={`${siteConfig.repoUrl}/issues/new/choose`}>{dict.footer.issues}</ExternalLink>
            </li>
            <li>
              <ExternalLink href={`${siteConfig.repoUrl}/blob/${siteConfig.repoBranch}/docs/CONTENT_GUIDE.md`}>
                {dict.footer.contentGuide}
              </ExternalLink>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold">{dict.footer.official}</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {officialSources.map((item) => (
              <li key={item.url}>
                <ExternalLink href={item.url}>{item.title}</ExternalLink>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="container-page space-y-1.5 py-6 text-xs leading-5 text-muted">
          <p>{dict.footer.license}</p>
          <p>{dict.footer.attribution}</p>
          <p>{dict.footer.trademark}</p>
        </div>
      </div>
    </footer>
  )
}
