import "server-only"

import en from "@/i18n/en.json"
import vi from "@/i18n/vi.json"
import type { Locale } from "@/lib/i18n"

export type Dictionary = typeof en

const dictionaries: Record<Locale, Dictionary> = { en, vi }

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale]
}
