import clsx from "clsx"
import { GraduationCap, Info, Lightbulb, TriangleAlert, type LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

export type CalloutType = "note" | "tip" | "warning" | "exam"

type CalloutStyle = {
  icon: LucideIcon
  box: string
  iconColor: string
}

const styles: Record<CalloutType, CalloutStyle> = {
  note: { icon: Info, box: "border-border bg-bg-soft", iconColor: "text-link" },
  tip: { icon: Lightbulb, box: "border-success/30 bg-success-soft", iconColor: "text-success" },
  warning: { icon: TriangleAlert, box: "border-danger/30 bg-danger-soft", iconColor: "text-danger" },
  exam: { icon: GraduationCap, box: "border-accent/50 bg-accent-soft", iconColor: "text-fg" },
}

type Props = {
  type?: CalloutType
  title?: string
  defaultTitles: Record<CalloutType, string>
  children: ReactNode
}

export function Callout({ type = "note", title, defaultTitles, children }: Props) {
  const style = styles[type] ?? styles.note
  const Icon = style.icon

  return (
    <aside className={clsx("rounded-xl border px-4 py-3.5", style.box)}>
      <p className="flex items-center gap-2 text-sm font-bold">
        <Icon className={clsx("size-4 shrink-0", style.iconColor)} />
        {title ?? defaultTitles[type] ?? defaultTitles.note}
      </p>
      <div className="mt-1.5 space-y-2 text-[0.95rem] leading-7 [&_ul]:mt-1">{children}</div>
    </aside>
  )
}
