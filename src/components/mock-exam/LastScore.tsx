"use client"

import { format } from "@/lib/format"
import { totalScore } from "@/lib/mock-exam"
import { useMockSession } from "@/lib/mock-session"

type Props = {
  id: string
  labels: { lastScore: string; running: string }
}

export function LastScore({ id, labels }: Props) {
  const session = useMockSession(id)
  if (!session) return null
  const text = session.scores ? format(labels.lastScore, { score: totalScore(session.scores) }) : labels.running
  return <p className="mt-3 text-sm font-bold text-link">{text}</p>
}
