"use client"

import clsx from "clsx"
import { ChevronDown, Menu } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import { SidebarModule, type SidebarModuleItem } from "@/components/lesson/SidebarModule"

type Props = {
  title: string
  href: string
  modules: SidebarModuleItem[]
  menuLabel: string
  completedLabel: string
}

export function CourseSidebar({ title, href, modules, menuLabel, completedLabel }: Props) {
  const pathname = usePathname()
  const asideRef = useRef<HTMLElement>(null)
  const [openPath, setOpenPath] = useState<string | null>(null)
  const open = openPath === pathname

  useEffect(() => {
    const aside = asideRef.current
    const active = aside?.querySelector<HTMLElement>("[aria-current=page]")
    if (!aside || !active || aside.scrollHeight <= aside.clientHeight) return

    const { top, bottom } = active.getBoundingClientRect()
    const view = aside.getBoundingClientRect()
    if (top < view.top || bottom > view.bottom) aside.scrollTop += top - view.top - view.height / 3
  }, [pathname])

  return (
    <aside
      ref={asideRef}
      className="thin-scrollbar pt-8 lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:overflow-y-auto lg:border-r lg:border-border lg:pr-4 lg:pb-8"
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls="course-menu"
        onClick={() => setOpenPath(open ? null : pathname)}
        className="flex h-12 w-full items-center gap-2 rounded-xl border border-border-control bg-surface px-4 text-sm font-bold lg:hidden"
      >
        <Menu className="size-4" />
        <span className="flex-1 text-left">{menuLabel}</span>
        <ChevronDown className={clsx("size-4 text-muted transition-transform", open && "rotate-180")} />
      </button>

      <nav
        id="course-menu"
        aria-label={menuLabel}
        className={clsx(
          "mt-2 space-y-1.5 rounded-xl border border-border bg-surface p-3 lg:mt-0 lg:block lg:border-0 lg:bg-transparent lg:p-0",
          !open && "hidden",
        )}
      >
        <Link
          href={href}
          className="mb-3 block rounded-lg px-2 py-1 text-sm font-bold -outline-offset-2 hover:underline"
        >
          {title}
        </Link>
        {modules.map((item) => (
          <SidebarModule key={item.number} item={item} pathname={pathname} completedLabel={completedLabel} />
        ))}
      </nav>
    </aside>
  )
}
