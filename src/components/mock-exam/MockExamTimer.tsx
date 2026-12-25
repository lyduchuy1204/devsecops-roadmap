"use client"

import clsx from "clsx"
import { Timer } from "lucide-react"
import { useEffect, useState } from "react"

import { formatTime } from "@/lib/mock-exam"

type Props = {
  deadline: number
  label: string
  onEnd: () => void
}

const LAST_MINUTES = 10 * 60 * 1000

export function MockExamTimer({ deadline, label, onEnd }: Props) {
  const [remaining, setRemaining] = useState(() => deadline - Date.now())

  useEffect(() => {
    const interval = window.setInterval(() => {
      const next = deadline - Date.now()
      setRemaining(next)
      if (next <= 0) onEnd()
    }, 1000)
    return () => window.clearInterval(interval)
  }, [deadline, onEnd])

  return (
    <p
      role="timer"
      aria-label={label}
      className={clsx(
        "inline-flex items-center gap-2 rounded-lg px-3 py-1.5 font-mono text-lg font-bold tabular-nums",
        remaining < LAST_MINUTES ? "bg-danger-soft text-danger" : "bg-primary-soft text-link",
      )}
    >
      <Timer className="size-4" aria-hidden="true" />
      {formatTime(remaining)}
    </p>
  )
}
