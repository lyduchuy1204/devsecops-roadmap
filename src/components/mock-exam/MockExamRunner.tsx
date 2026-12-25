"use client"

import { useCallback, useRef, type ReactNode, type RefObject } from "react"

import { MockExamIntro } from "@/components/mock-exam/MockExamIntro"
import { MockExamResult } from "@/components/mock-exam/MockExamResult"
import { MockExamTask } from "@/components/mock-exam/MockExamTask"
import { MockExamTaskList } from "@/components/mock-exam/MockExamTaskList"
import { MockExamTimer } from "@/components/mock-exam/MockExamTimer"
import type { MockExamInfo, MockLabels } from "@/components/mock-exam/types"
import { Badge } from "@/components/ui/Badge"
import { buttonClass } from "@/components/ui/Button"
import { focusHeading } from "@/lib/focus-heading"
import { format } from "@/lib/format"
import { clearSession, startSession, updateSession, useMockSession } from "@/lib/mock-session"

type Props = {
  mock: MockExamInfo
  labels: MockLabels
  header: ReactNode
  tasks: ReactNode[]
}

function focusAfterRender(ref: RefObject<HTMLHeadingElement | null>) {
  window.requestAnimationFrame(() => focusHeading(ref.current))
}

export function MockExamRunner({ mock, labels, header, tasks }: Props) {
  const taskRef = useRef<HTMLHeadingElement>(null)
  const resultRef = useRef<HTMLHeadingElement>(null)
  const session = useMockSession(mock.id)
  const text = labels.mock

  const finish = useCallback(() => {
    updateSession(mock.id, { mode: "review", finishedAt: Date.now() })
    focusAfterRender(resultRef)
  }, [mock.id])

  function start(mode: "exam" | "practice") {
    startSession(mock.id, mode)
    focusAfterRender(taskRef)
  }

  if (!session) {
    return (
      <>
        {header}
        <div className="container-page py-8 sm:py-10">
          <MockExamIntro mock={mock} labels={labels} onStart={start} />
        </div>
      </>
    )
  }

  const index = Math.max(
    0,
    mock.tasks.findIndex((task) => task.number === session.current),
  )
  const deadline = session.startedAt + mock.durationMinutes * 60 * 1000

  function select(number: number) {
    updateSession(mock.id, { current: number })
    focusAfterRender(taskRef)
  }

  function toggle(list: "done" | "flagged", number: number) {
    if (!session) return
    const numbers = session[list]
    const next = numbers.includes(number) ? numbers.filter((item) => item !== number) : [...numbers, number]
    updateSession(mock.id, { [list]: next })
  }

  return (
    <div className="container-page pb-10">
      <div className="sticky top-16 z-20 -mx-4 mb-6 flex flex-wrap items-center gap-3 border-b border-border bg-bg/95 px-4 py-3 backdrop-blur sm:mx-0 sm:px-0">
        <h1 className="font-extrabold tracking-tight">{mock.title}</h1>
        {session.mode === "exam" ? (
          <MockExamTimer deadline={deadline} label={text.timeLeft} onEnd={finish} />
        ) : (
          <Badge tone="primary">{session.mode === "practice" ? text.practiceMode : text.reviewMode}</Badge>
        )}
        <p className="text-sm font-semibold text-muted">
          {format(text.progress, { done: session.done.length, total: mock.tasks.length })}
        </p>
        <div className="ml-auto">
          {session.mode === "exam" ? (
            <button type="button" onClick={finish} className={buttonClass("primary")}>
              {text.finish}
            </button>
          ) : (
            <button type="button" onClick={() => clearSession(mock.id)} className={buttonClass("outline")}>
              {session.mode === "practice" ? text.leave : text.restart}
            </button>
          )}
        </div>
      </div>

      {session.mode === "review" ? (
        <div className="mb-10">
          <MockExamResult
            mock={mock}
            scores={session.scores}
            labels={labels}
            headingRef={resultRef}
            onScores={(scores) => {
              updateSession(mock.id, { scores })
              focusAfterRender(resultRef)
            }}
          />
        </div>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-40 lg:max-h-[calc(100dvh-11rem)] lg:self-start lg:overflow-y-auto">
          <MockExamTaskList tasks={mock.tasks} session={session} labels={text} onSelect={select} />
        </div>
        <MockExamTask
          mock={mock}
          index={index}
          session={session}
          labels={labels}
          headingRef={taskRef}
          onSelect={select}
          onToggle={toggle}
        >
          {tasks[index]}
        </MockExamTask>
      </div>
    </div>
  )
}
