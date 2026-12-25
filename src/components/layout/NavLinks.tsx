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

export function NavLinks({ items, orientation = "row", onNavigate }: Props) {
  const pathname = usePathname()

  return (
    <ul className={clsx("flex gap-1", orientation === "row" ? "items-center" : "flex-col")}>
      {items.map((item) => {
        const current = pathname === item.href
        const active = current || pathname.startsWith(`${item.href}/`)
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={current ? "page" : active ? "true" : undefined}
              className={clsx(
                "flex h-10 items-center rounded-lg px-3 text-sm font-semibold whitespace-nowrap transition-colors",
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
