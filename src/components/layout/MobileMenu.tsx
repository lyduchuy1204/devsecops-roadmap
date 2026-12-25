"use client"

import { Menu, X } from "lucide-react"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { NavLinks, type NavItem } from "@/components/layout/NavLinks"

type Props = {
  items: NavItem[]
  label: string
  openLabel: string
  closeLabel: string
  children?: ReactNode
}

const PANEL_ID = "mobile-menu"

export function MobileMenu({ items, label, openLabel, closeLabel, children }: Props) {
  const panelRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  function close() {
    panelRef.current?.hidePopover()
  }

  useEffect(close, [pathname])

  return (
    <div className="lg:hidden">
      <button
        type="button"
        popoverTarget={PANEL_ID}
        aria-expanded={open}
        aria-label={open ? closeLabel : openLabel}
        className="grid size-10 place-items-center rounded-lg text-muted hover:bg-bg-soft hover:text-fg"
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>

      <div
        ref={panelRef}
        id={PANEL_ID}
        popover="auto"
        onToggle={(event) => setOpen(event.newState === "open")}
        className="fixed inset-x-0 top-16 bottom-auto m-0 max-h-[calc(100dvh-4rem)] w-full overflow-y-auto border-b border-border bg-bg px-5 py-4 text-fg shadow-card"
      >
        <nav aria-label={label}>
          <NavLinks items={items} orientation="column" onNavigate={close} />
        </nav>
        {children ? <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">{children}</div> : null}
      </div>
    </div>
  )
}
