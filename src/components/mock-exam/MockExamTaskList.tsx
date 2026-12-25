import clsx from "clsx"
import { Check, Flag } from "lucide-react"

import type { MockLabels } from "@/components/mock-exam/types"
import { format } from "@/lib/format"
import type { MockTaskInfo } from "@/lib/mock-exam"
import type { MockSession } from "@/lib/mock-session"

type Props = {
  tasks: MockTaskInfo[]
  session: MockSession
  labels: MockLabels["mock"]
  onSelect: (number: number) => void
}

export function MockExamTaskList({ tasks, session, labels, onSelect }: Props) {
  return (
    <nav aria-label={labels.tasks}>
      <ol className="grid grid-cols-8 gap-1.5 lg:grid-cols-1">
        {tasks.map(({ number, title, points }) => {
          const isDone = session.done.includes(number)
          const isFlagged = session.flagged.includes(number)
          const isCurrent = session.current === number
          const score = session.scores?.[number]
          const state = [isDone && labels.done, isFlagged && labels.flagged].filter(Boolean).join(", ")
          return (
            <li key={number}>
              <button
                type="button"
                onClick={() => onSelect(number)}
                aria-current={isCurrent ? "step" : undefined}
                aria-label={[format(labels.task, { number }), title, state].filter(Boolean).join(", ")}
                className={clsx(
                  "flex min-h-11 w-full items-center justify-center gap-2.5 rounded-lg border px-2 text-sm font-semibold lg:justify-start lg:px-3 lg:py-2 lg:text-left",
                  isCurrent ? "border-primary bg-primary-soft text-link" : "border-transparent hover:bg-bg-soft",
                )}
              >
                <span className="font-mono text-xs">{number}</span>
                <span className="hidden min-w-0 flex-1 leading-5 lg:block">{title}</span>
                {isFlagged ? <Flag className="size-3.5 shrink-0 text-accent" aria-hidden="true" /> : null}
                {isDone && score === undefined ? (
                  <Check className="size-3.5 shrink-0 text-success" aria-hidden="true" />
                ) : null}
                <span className="hidden shrink-0 text-xs text-muted lg:block">
                  {score === undefined ? points : `${score}/${points}`}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
