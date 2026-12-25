import en from "@/i18n/en.json"
import vi from "@/i18n/vi.json"
import type { Locale } from "@/lib/i18n"

export type Dictionary = typeof en

const dictionaries: Record<Locale, Dictionary> = { en, vi }

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale]
}

export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""))
}
