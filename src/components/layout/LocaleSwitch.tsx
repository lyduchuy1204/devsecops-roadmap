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
  fallbackPath?: string
}

function Switch({ locale, label, pathname }: Props & { pathname: string }) {
  return (
    <div role="group" aria-label={label} className="flex items-center rounded-lg border border-border bg-surface p-0.5">
      {locales.map((item) => (
        <Link
          key={item}
          href={switchLocalePath(pathname, item)}
          hrefLang={item}
          lang={item}
          title={localeNames[item]}
          aria-current={item === locale ? "true" : undefined}
          onClick={() => rememberLocale(item)}
          className={clsx(
            "rounded-md px-2 py-1 text-xs font-bold tracking-wide uppercase transition-colors",
            item === locale ? "bg-primary text-primary-fg" : "text-muted hover:text-fg",
          )}
        >
          {item}
        </Link>
      ))}
    </div>
  )
}

export function LocaleSwitch(props: Props) {
  const pathname = usePathname()
  return <Switch {...props} pathname={pathname} />
}

export function LocaleSwitchFallback(props: Props) {
  return <Switch {...props} pathname={props.fallbackPath ?? `/${props.locale}`} />
}
