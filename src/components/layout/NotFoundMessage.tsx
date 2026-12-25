"use client"

import Link from "next/link"
import { useParams } from "next/navigation"

import { buttonClass } from "@/components/ui/Button"
import type { Dictionary } from "@/lib/dictionary"
import { defaultLocale, isLocale, type Localized } from "@/lib/i18n"

type Props = {
  texts: Localized<Dictionary["notFound"]>
}

export function NotFoundMessage({ texts }: Props) {
  const { locale: param } = useParams<{ locale: string }>()
  const locale = isLocale(param) ? param : defaultLocale
  const text = texts[locale]

  return (
    <div className="container-page py-28 text-center">
      <p className="font-mono text-sm font-bold text-muted">404</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{text.title}</h1>
      <p className="mt-3 text-muted">{text.text}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href={`/${locale}`} className={buttonClass("primary")}>
          {text.home}
        </Link>
        <Link href={`/${locale}/learn/kubernetes`} className={buttonClass("outline")}>
          {text.course}
        </Link>
      </div>
    </div>
  )
}
