import { ArrowLeft, ArrowRight, Check, Flag } from "lucide-react"
import type { ReactNode } from "react"

import { CommandLine } from "@/components/mock-exam/CommandLine"
import type { MockExamInfo, MockLabels } from "@/components/mock-exam/types"
import { Badge } from "@/components/ui/Badge"
import { buttonClass } from "@/components/ui/Button"
import { format } from "@/lib/format"
import type { MockSession } from "@/lib/mock-session"

type Props = {
  mock: MockExamInfo
  index: number
  session: MockSession
  labels: MockLabels
  headingRef: React.Ref<HTMLHeadingElement>
  children: ReactNode
  onSelect: (number: number) => void
  onToggle: (list: "done" | "flagged", number: number) => void
}

export function MockExamTask({ mock, index, session, labels, headingRef, children, onSelect, onToggle }: Props) {
  const text = labels.mock
  const task = mock.tasks[index]
  const previous = mock.tasks[index - 1]
  const next = mock.tasks[index + 1]
  const isDone = session.done.includes(task.number)
  const isFlagged = session.flagged.includes(task.number)
  const labCommand = (command: string) => `labs/exam.sh ${command} ${mock.examId} ${mock.mockId} ${task.number}`

  return (
    <article className="min-w-0">
      <p className="text-xs font-bold tracking-widest text-muted uppercase">
        {format(text.taskOf, { number: task.number, total: mock.tasks.length })}
      </p>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mt-1 scroll-mt-40 text-2xl font-extrabold tracking-tight outline-none"
      >
        {task.title}
      </h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <Badge>{format(text.points, { points: task.points })}</Badge>
        <Badge>{format(text.minutes, { minutes: task.minutes })}</Badge>
        <Badge>{task.domain}</Badge>
      </div>

      <div className="mt-5 space-y-2">
        <p className="text-sm font-semibold">{text.useContext}</p>
        <CommandLine command={`kubectl config use-context kind-${task.cluster}`} labels={labels.lesson} />
      </div>
      {session.mode === "practice" ? (
        <div className="mt-4 space-y-2">
          <p className="text-sm font-semibold">{text.practiceCommands}</p>
          <CommandLine command={`${labCommand("start")}\n${labCommand("check")}`} labels={labels.lesson} />
        </div>
      ) : null}

      <div className="prose-lesson mt-6" data-solutions={session.mode === "exam" ? "hidden" : "shown"}>
        {children}
      </div>
      {session.mode === "exam" ? <p className="mt-6 text-sm text-muted">{text.solutionLater}</p> : null}

      <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-border pt-5">
        {session.mode === "review" ? null : (
          <>
            <button
              type="button"
              aria-pressed={isDone}
              onClick={() => onToggle("done", task.number)}
              className={buttonClass(isDone ? "outline" : "primary")}
            >
              <Check className="size-4" />
              {isDone ? text.done : text.markDone}
            </button>
            <button
              type="button"
              aria-pressed={isFlagged}
              onClick={() => onToggle("flagged", task.number)}
              className={buttonClass("outline")}
            >
              <Flag className="size-4" />
              {isFlagged ? text.unflag : text.flag}
            </button>
          </>
        )}
        <div className="ml-auto flex gap-2">
          <button
            type="button"
            disabled={!previous}
            aria-label={text.previous}
            onClick={() => previous && onSelect(previous.number)}
            className={buttonClass("outline")}
          >
            <ArrowLeft className="size-4" />
          </button>
          <button
            type="button"
            disabled={!next}
            onClick={() => next && onSelect(next.number)}
            className={buttonClass("outline")}
          >
            {text.next}
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </article>
  )
}
