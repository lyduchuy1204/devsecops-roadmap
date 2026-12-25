"use client"

import clsx from "clsx"
import Link from "next/link"
import { useId, useState, type FormEvent, type Ref } from "react"

import { CommandLine } from "@/components/mock-exam/CommandLine"
import type { MockExamInfo, MockLabels } from "@/components/mock-exam/types"
import { buttonClass } from "@/components/ui/Button"
import { format } from "@/lib/format"
import { lessonsToReview, parseResultCode, scoreDomains, totalScore } from "@/lib/mock-exam"

type Props = {
  mock: MockExamInfo
  scores: Record<string, number> | null
  labels: MockLabels
  headingRef: Ref<HTMLHeadingElement>
  onScores: (scores: Record<string, number>) => void
}

const HEADING = "scroll-mt-40 font-extrabold tracking-tight outline-none"

export function MockExamResult({ mock, scores, labels, headingRef, onScores }: Props) {
  const text = labels.mock
  const inputId = useId()
  const [isInvalid, setIsInvalid] = useState(false)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const code = String(new FormData(event.currentTarget).get("code"))
    const parsed = parseResultCode(code, mock.id, mock.tasks)
    setIsInvalid(!parsed)
    if (parsed) onScores(parsed)
  }

  if (scores) return <ScoreReport mock={mock} scores={scores} text={text} headingRef={headingRef} />

  return (
    <section aria-labelledby={`${inputId}-title`} className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <h2 ref={headingRef} id={`${inputId}-title`} tabIndex={-1} className={clsx(HEADING, "text-xl")}>
        {text.scoreTitle}
      </h2>
      <p className="mt-2 leading-7 text-muted">{text.scoreText}</p>
      <div className="mt-4">
        <CommandLine command={`labs/exam.sh check ${mock.examId} ${mock.mockId}`} labels={labels.lesson} />
      </div>
      <form onSubmit={submit} className="mt-5">
        <label htmlFor={inputId} className="text-sm font-semibold">
          {text.codeLabel}
        </label>
        <div className="mt-1.5 flex flex-wrap gap-3">
          <input
            id={inputId}
            name="code"
            required
            autoComplete="off"
            spellCheck={false}
            placeholder={`${mock.id}:1=6,2=7`}
            aria-invalid={isInvalid}
            aria-describedby={`${inputId}-error`}
            className="h-11 min-w-0 flex-1 rounded-lg border border-border-control bg-surface px-3 font-mono text-sm"
          />
          <button type="submit" className={buttonClass("primary")}>
            {text.showScore}
          </button>
        </div>
        <p id={`${inputId}-error`} role="alert" className="mt-2 text-sm font-semibold text-danger">
          {isInvalid ? format(text.codeError, { id: mock.id }) : null}
        </p>
      </form>
    </section>
  )
}

type ReportProps = {
  mock: MockExamInfo
  scores: Record<string, number>
  text: MockLabels["mock"]
  headingRef: Ref<HTMLHeadingElement>
}

function ScoreReport({ mock, scores, text, headingRef }: ReportProps) {
  const score = totalScore(scores)
  const total = mock.tasks.reduce((sum, task) => sum + task.points, 0)
  const hasPassed = score >= (total * mock.passingScore) / 100
  const lessons = lessonsToReview(mock.tasks, scores)

  return (
    <section aria-labelledby="mock-score" className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <h2 ref={headingRef} id="mock-score" tabIndex={-1} className={clsx(HEADING, "text-4xl")}>
          {format(text.scoreValue, { score, total })}
        </h2>
        <p
          className={clsx(
            "rounded-lg px-3 py-1.5 text-sm font-bold",
            hasPassed ? "bg-success-soft text-success" : "bg-danger-soft text-danger",
          )}
        >
          {format(hasPassed ? text.passed : text.failed, { score: mock.passingScore })}
        </p>
      </div>
      <dl className="mt-6 space-y-4">
        {scoreDomains(mock.tasks, scores).map(({ domain, earned, total: points, ratio }) => (
          <div key={domain}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <dt className="font-semibold">{domain}</dt>
              <dd className="font-bold">
                {earned}/{points}
              </dd>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-bg-soft" aria-hidden="true">
              <div className="h-full rounded-full bg-accent" style={{ width: `${Math.round(ratio * 100)}%` }} />
            </div>
          </div>
        ))}
      </dl>
      {lessons.length > 0 ? (
        <>
          <h3 className="mt-6 text-sm font-bold">{text.reviewLessons}</h3>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {lessons.map(({ href, title }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="inline-block rounded-lg border border-border bg-bg-soft px-2.5 py-1.5 text-xs font-semibold hover:border-primary"
                >
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  )
}
