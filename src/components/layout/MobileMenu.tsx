"use client"

import { Menu, X } from "lucide-react"
import { Suspense, useState, type ReactNode } from "react"

import { NavLinks, NavLinksFallback, type NavItem } from "@/components/layout/NavLinks"

type Props = {
  items: NavItem[]
  openLabel: string
  closeLabel: string
  children?: ReactNode
}

export function MobileMenu({ items, openLabel, closeLabel, children }: Props) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? closeLabel : openLabel}
        className="grid size-9 place-items-center rounded-lg text-muted hover:bg-bg-soft hover:text-fg"
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>

      {open ? (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-full border-b border-border bg-bg px-5 py-4 shadow-card"
        >
          <nav>
            <Suspense fallback={<NavLinksFallback items={items} orientation="column" onNavigate={close} />}>
              <NavLinks items={items} orientation="column" onNavigate={close} />
            </Suspense>
          </nav>
          {children ? <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">{children}</div> : null}
        </div>
      ) : null}
    </div>
  )
}
