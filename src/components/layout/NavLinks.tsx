"use client"

import clsx from "clsx"
import Link from "next/link"
import { usePathname } from "next/navigation"

export type NavItem = {
  href: string
  label: string
}

type Props = {
  items: NavItem[]
  orientation?: "row" | "column"
  onNavigate?: () => void
}

function Links({ items, orientation = "row", onNavigate, pathname }: Props & { pathname: string | null }) {
  return (
    <ul className={clsx("flex", orientation === "row" ? "items-center gap-1" : "flex-col gap-1")}>
      {items.map((item) => {
        const active = pathname !== null && (pathname === item.href || pathname.startsWith(`${item.href}/`))
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "block rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                active ? "bg-primary-soft text-fg" : "text-muted hover:bg-bg-soft hover:text-fg",
              )}
            >
              {item.label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export function NavLinks(props: Props) {
  const pathname = usePathname()
  return <Links {...props} pathname={pathname} />
}

export function NavLinksFallback(props: Props) {
  return <Links {...props} pathname={null} />
}
