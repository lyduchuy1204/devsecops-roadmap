import clsx from "clsx"
import type { ReactNode } from "react"

type Tone = "neutral" | "primary" | "accent" | "success"

const tones: Record<Tone, string> = {
  neutral: "border-border bg-bg-soft text-muted",
  primary: "border-transparent bg-primary-soft text-fg",
  accent: "border-transparent bg-accent-soft text-fg",
  success: "border-transparent bg-success-soft text-success",
}

export function Badge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: Tone
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export function ExamBadge({ exam }: { exam: string }) {
  return (
    <span className="inline-flex items-center rounded-md border border-border bg-surface px-1.5 py-0.5 font-mono text-[0.68rem] font-bold tracking-wide text-muted uppercase">
      {exam}
    </span>
  )
}
