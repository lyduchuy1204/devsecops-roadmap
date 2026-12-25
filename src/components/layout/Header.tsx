import Link from "next/link"

import { HeaderContainer } from "@/components/layout/HeaderContainer"
import { LocaleSwitch } from "@/components/layout/LocaleSwitch"
import { MobileMenu } from "@/components/layout/MobileMenu"
import { NavLinks, type NavItem } from "@/components/layout/NavLinks"
import { ThemeToggle } from "@/components/layout/ThemeToggle"
import { SearchButton } from "@/components/search/SearchButton"
import { GitHubIcon, Logo } from "@/components/ui/Logo"
import { siteConfig } from "@/config/site"
import type { Dictionary } from "@/lib/dictionary"
import type { Locale } from "@/lib/i18n"

type Props = {
  locale: Locale
  dict: Dictionary
}

export function Header({ locale, dict }: Props) {
  const items: NavItem[] = [
    { href: `/${locale}/roadmap`, label: dict.nav.roadmap },
    { href: `/${locale}/learn/kubernetes`, label: dict.nav.kubernetes },
    { href: `/${locale}/exams`, label: dict.nav.exams },
    { href: `/${locale}/practice`, label: dict.nav.practice },
    { href: `/${locale}/contribute`, label: dict.nav.contribute },
  ]

  const localeSwitch = <LocaleSwitch locale={locale} label={dict.nav.language} />

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur-md">
      <HeaderContainer>
        <Link
          href={`/${locale}`}
          aria-label={siteConfig.name}
          className="flex h-10 min-w-10 shrink-0 items-center gap-2.5 rounded-lg font-bold tracking-tight"
        >
          <Logo className="size-8" />
          <span className="hidden text-[0.95rem] sm:block">{siteConfig.name}</span>
        </Link>

        <nav className="ml-4 hidden lg:block" aria-label={dict.nav.main}>
          <NavLinks items={items} />
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <SearchButton locale={locale} labels={dict.search} buttonLabel={dict.nav.search} />
          <div className="hidden sm:block">{localeSwitch}</div>
          <ThemeToggle label={dict.nav.theme} />
          <a
            href={siteConfig.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={dict.nav.github}
            title={dict.nav.github}
            className="hidden size-10 place-items-center rounded-lg text-muted transition-colors hover:bg-bg-soft hover:text-fg sm:grid"
          >
            <GitHubIcon className="size-[1.15rem]" />
          </a>
          <MobileMenu items={items} label={dict.nav.main} openLabel={dict.nav.openMenu} closeLabel={dict.nav.closeMenu}>
            <div className="sm:hidden">{localeSwitch}</div>
            <a
              href={siteConfig.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-10 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-muted hover:text-fg"
            >
              <GitHubIcon className="size-4" />
              GitHub
            </a>
          </MobileMenu>
        </div>
      </HeaderContainer>
    </header>
  )
}
