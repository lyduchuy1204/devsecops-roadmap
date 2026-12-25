"use client"

import { Moon, Sun } from "lucide-react"
import { useLayoutEffect } from "react"

import { restoreTheme, toggleTheme } from "@/lib/theme"

type Props = {
  label: string
}

export function ThemeToggle({ label }: Props) {
  useLayoutEffect(restoreTheme, [])

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="grid size-10 place-items-center rounded-lg text-muted transition-colors hover:bg-bg-soft hover:text-fg"
    >
      <Sun className="size-[1.1rem] dark:hidden" />
      <Moon className="hidden size-[1.1rem] dark:block" />
    </button>
  )
}
