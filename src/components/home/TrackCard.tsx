import { ArrowRight } from "lucide-react"
import Link from "next/link"

import { Badge } from "@/components/ui/Badge"

type Props = {
  title: string
  summary: string
  topics: string[]
  available: boolean
  statusLabel: string
  href: string
  actionLabel: string
}

export function TrackCard({ title, summary, topics, available, statusLabel, href, actionLabel }: Props) {
  return (
    <article
      className={`flex h-full flex-col rounded-2xl border bg-surface p-5 transition-shadow hover:shadow-card ${
        available ? "border-accent" : "border-border"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-bold tracking-tight">{title}</h3>
        <Badge tone={available ? "accent" : "neutral"}>{statusLabel}</Badge>
      </div>
      <p className="mt-2 text-sm leading-6 text-muted">{summary}</p>
      {topics.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {topics.map((topic) => (
            <li
              key={topic}
              className="rounded-md bg-bg-soft px-2 py-0.5 font-mono text-[0.7rem] font-medium text-muted"
            >
              {topic}
            </li>
          ))}
        </ul>
      ) : null}
      <Link
        href={href}
        className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-bold text-link hover:underline"
      >
        {actionLabel}
        <ArrowRight className="size-4" />
      </Link>
    </article>
  )
}
