import type { Metadata } from "next"

import { siteConfig } from "@/config/site"
import { locales, type Locale } from "@/lib/i18n"

type PageMetadataInput = {
  locale: Locale
  path: string
  title: string
  description: string
}

export function pageMetadata({ locale, path, title, description }: PageMetadataInput): Metadata {
  const languages = Object.fromEntries(locales.map((item) => [item, `/${item}${path}`]))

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
      locale: locale === "vi" ? "vi_VN" : "en_US",
      type: "website",
    },
  }
}
