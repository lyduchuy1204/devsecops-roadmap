"use client"

import clsx from "clsx"
import type { ReactNode } from "react"

import { useIsLessonPage } from "@/lib/use-is-lesson-page"

type Props = {
  children: ReactNode
}

export function HeaderContainer({ children }: Props) {
  const isLessonPage = useIsLessonPage()

  return (
    <div className={clsx(isLessonPage ? "container-wide" : "container-page", "flex h-16 items-center gap-3")}>
      {children}
    </div>
  )
}
