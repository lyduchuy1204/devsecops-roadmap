import type { Metadata } from "next"

import { siteConfig } from "@/config/site"
import { getDictionary } from "@/lib/dictionary"
import { isLocale, locales, type Locale } from "@/lib/i18n"

type PageMetadataInput = {
  locale: Locale
  path: string
  title: string
  description: string
}

const openGraphLocales: Record<Locale, string> = { en: "en_US", vi: "vi_VN" }

export function pageMetadata({ locale, path, title, description }: PageMetadataInput): Metadata {
  const languages = Object.fromEntries(locales.map((item) => [item, `/${item}${path}`]))
  const image = { url: `/images/social/${locale}.png`, width: 1200, height: 630, alt: siteConfig.name }

  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: { ...languages, "x-default": `/en${path}` },
    },
    openGraph: {
      title,
      description,
      url: `/${locale}${path}`,
      siteName: siteConfig.name,
      locale: openGraphLocales[locale],
      type: "website",
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  }
}

export function notFoundMetadata(locale: string): Metadata {
  return isLocale(locale) ? { title: getDictionary(locale).notFound.title } : {}
}
