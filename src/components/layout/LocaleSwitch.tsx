"use client"

import clsx from "clsx"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { localeCookie, localeNames, locales, switchLocalePath, type Locale } from "@/lib/i18n"

function rememberLocale(locale: Locale) {
  document.cookie = `${localeCookie}=${locale}; path=/; max-age=31536000; SameSite=Lax`
}

type Props = {
  locale: Locale
  label: string
}

export function LocaleSwitch({ locale, label }: Props) {
  const pathname = usePathname()

  return (
    <div
      role="group"
      aria-label={label}
      className="flex h-10 items-center rounded-lg border border-border-control bg-surface p-0.5"
    >
      {locales.map((item) => (
        <Link
          key={item}
          href={switchLocalePath(pathname, item)}
          prefetch={false}
          hrefLang={item}
          lang={item}
          title={localeNames[item]}
          aria-current={item === locale ? "true" : undefined}
          onClick={() => rememberLocale(item)}
          className={clsx(
            "grid h-full min-w-10 place-items-center rounded-md text-xs font-bold tracking-wide uppercase transition-colors",
            item === locale ? "bg-primary text-primary-fg" : "text-muted hover:text-fg",
          )}
        >
          {item}
        </Link>
      ))}
    </div>
  )
}
