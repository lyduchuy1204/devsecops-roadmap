export const locales = ["en", "vi"] as const

export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = "en"

export const localeCookie = "locale"

export const localeNames: Record<Locale, string> = {
  en: "English",
  vi: "Tiếng Việt",
}

export type Localized<T = string> = Record<Locale, T>

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value)
}

export function switchLocalePath(pathname: string, target: Locale): string {
  const parts = pathname.split("/")
  if (parts.length > 1 && isLocale(parts[1])) {
    parts[1] = target
    return parts.join("/") || `/${target}`
  }
  return `/${target}${pathname === "/" ? "" : pathname}`
}
