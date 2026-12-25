"use client"

import clsx from "clsx"
import { ArrowRight, ChevronDown } from "lucide-react"
import Link from "next/link"

import { Badge } from "@/components/ui/Badge"
import { usePopover } from "@/lib/use-popover"

export type CourseMenuStage = {
  id: string
  title: string
  courses: { id: string; title: string; href: string | null }[]
}

type Props = {
  label: string
  roadmapHref: string
  roadmapLabel: string
  openLabel: string
  stages: CourseMenuStage[]
}

const PANEL_ID = "course-menu"

export function CourseMenu({ label, roadmapHref, roadmapLabel, openLabel, stages }: Props) {
  const { panelRef, open, close, onToggle } = usePopover()

  return (
    <>
      <button
        type="button"
        popoverTarget={PANEL_ID}
        aria-expanded={open}
        className={clsx(
          "flex h-10 shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold whitespace-nowrap transition-colors",
          open ? "bg-primary-soft text-fg" : "text-muted hover:bg-bg-soft hover:text-fg",
        )}
      >
        {label}
        <ChevronDown className={clsx("size-4 transition-transform", open && "rotate-180")} />
      </button>

      <div
        ref={panelRef}
        id={PANEL_ID}
        popover="auto"
        onToggle={onToggle}
        className="fixed inset-x-0 top-16 bottom-auto m-0 w-full border-b border-border bg-bg text-fg shadow-card"
      >
        <nav aria-label={label} className="container-page py-8">
          <ul className="grid grid-cols-5 gap-6">
            {stages.map((stage) => (
              <li key={stage.id}>
                <Link href={`${roadmapHref}#${stage.id}`} onClick={close} className="text-sm font-bold hover:underline">
                  {stage.title}
                </Link>
                <ul className="mt-3 space-y-2.5 text-sm">
                  {stage.courses.map((course) => (
                    <li key={course.id}>
                      {course.href ? (
                        <>
                          <Link href={course.href} onClick={close} className="font-bold text-link hover:underline">
                            {course.title}
                          </Link>
                          <Badge tone="success" className="mt-1.5 flex w-fit">
                            {openLabel}
                          </Badge>
                        </>
                      ) : (
                        <span className="text-muted">{course.title}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <Link
            href={roadmapHref}
            onClick={close}
            className="mt-8 inline-flex items-center gap-1.5 text-sm font-bold text-link hover:underline"
          >
            {roadmapLabel}
            <ArrowRight className="size-4" />
          </Link>
        </nav>
      </div>
    </>
  )
}
