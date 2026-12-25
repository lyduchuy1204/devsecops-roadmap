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
    <div role="group" aria-label={label} className="flex rounded-lg bg-surface ring-1 ring-border-control ring-inset">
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
          className="group grid size-10 place-items-center rounded-lg"
        >
          <span
            className={clsx(
              "rounded-md px-2 py-1.5 text-xs font-bold tracking-wide uppercase transition-colors",
              item === locale ? "bg-primary text-primary-fg" : "text-muted group-hover:text-fg",
            )}
          >
            {item}
          </span>
        </Link>
      ))}
    </div>
  )
}
