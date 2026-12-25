import clsx from "clsx"
import { ChevronDown } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { LessonCheck } from "@/components/lesson/LessonCheck"

type SidebarLesson = {
  id: string
  href: string
  title: string
}

export type SidebarModuleItem = {
  number: number
  title: string
  lessons: SidebarLesson[]
}

type Props = {
  item: SidebarModuleItem
  pathname: string
  completedLabel: string
}

export function SidebarModule({ item, pathname, completedLabel }: Props) {
  const active = item.lessons.some((lesson) => lesson.href === pathname)
  const [wasActive, setWasActive] = useState(active)
  const [open, setOpen] = useState(active)

  if (active !== wasActive) {
    setWasActive(active)
    if (active) setOpen(true)
  }

  return (
    <details open={open} onToggle={(event) => setOpen(event.currentTarget.open)} className="group">
      <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-bold -outline-offset-2 hover:bg-bg-soft lg:min-h-0 [&::-webkit-details-marker]:hidden">
        <span className="w-5 shrink-0 font-mono text-xs text-muted">{String(item.number).padStart(2, "0")}</span>
        <span className="flex-1">{item.title}</span>
        <ChevronDown className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
      </summary>
      <ul className="mt-1 mb-2 ml-[1.1rem] space-y-0.5 border-l border-border pl-2">
        {item.lessons.map((lesson) => {
          const current = lesson.href === pathname
          return (
            <li key={lesson.id}>
              <Link
                href={lesson.href}
                aria-current={current ? "page" : undefined}
                className={clsx(
                  "flex min-h-10 items-start gap-2 rounded-lg px-2 py-2.5 text-sm leading-5 -outline-offset-2 transition-colors lg:min-h-0 lg:py-1.5",
                  current ? "bg-primary-soft font-semibold text-fg" : "text-muted hover:bg-bg-soft hover:text-fg",
                )}
              >
                <LessonCheck lessonId={lesson.id} label={completedLabel} className="mt-0.5" />
                <span className="flex-1">{lesson.title}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </details>
  )
}
