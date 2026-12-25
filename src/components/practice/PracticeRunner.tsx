"use client"

import clsx from "clsx"
import { RotateCcw } from "lucide-react"
import { useMemo, useState } from "react"

import { QuestionCard } from "@/components/practice/QuestionCard"
import { buttonClass } from "@/components/ui/Button"
import type { Dictionary } from "@/lib/dictionary"
import { format } from "@/lib/format"
import type { QuizItem } from "@/lib/quiz"

type Option = {
  value: string
  label: string
}

type SelectProps = {
  label: string
  value: string
  options: Option[]
  onChange: (value: string) => void
}

type Props = {
  items: QuizItem[]
  exams: Option[]
  modules: Option[]
  initialExam?: string
  labels: Dictionary["practice"]
  quizLabels: Dictionary["quiz"]
}

type Session = {
  items: QuizItem[]
  position: number
  results: boolean[]
}

const COUNTS = [10, 20, 40]
const ALL = "all"

function shuffle<T>(list: T[]): T[] {
  return list
    .map((value) => ({ value, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ value }) => value)
}

function Select({ label, value, options, onChange }: SelectProps) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 block h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm font-medium"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export function PracticeRunner({ items, exams, modules, initialExam, labels, quizLabels }: Props) {
  const [exam, setExam] = useState(initialExam && exams.some((item) => item.value === initialExam) ? initialExam : ALL)
  const [moduleSlug, setModuleSlug] = useState(ALL)
  const [count, setCount] = useState(COUNTS[0])
  const [session, setSession] = useState<Session | null>(null)

  const matching = useMemo(
    () =>
      items.filter(
        (item) => (exam === ALL || item.exams.includes(exam)) && (moduleSlug === ALL || item.moduleSlug === moduleSlug),
      ),
    [items, exam, moduleSlug],
  )

  function start() {
    setSession({ items: shuffle(matching).slice(0, count), position: 0, results: [] })
    window.scrollTo({ top: 0 })
  }

  if (!session) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label={labels.exam}
            value={exam}
            onChange={setExam}
            options={[{ value: ALL, label: labels.all }, ...exams]}
          />
          <Select
            label={labels.module}
            value={moduleSlug}
            onChange={setModuleSlug}
            options={[{ value: ALL, label: labels.all }, ...modules]}
          />
        </div>

        <fieldset className="mt-5">
          <legend className="text-sm font-semibold">{labels.count}</legend>
          <div className="mt-1.5 flex gap-2">
            {COUNTS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={count === value}
                onClick={() => setCount(value)}
                className={clsx(
                  "h-10 min-w-14 rounded-lg border px-3 text-sm font-semibold",
                  count === value ? "border-primary bg-primary text-primary-fg" : "border-border hover:border-primary",
                )}
              >
                {value}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button type="button" onClick={start} disabled={matching.length === 0} className={buttonClass("primary")}>
            {labels.start}
          </button>
          <p className="text-sm text-muted" aria-live="polite">
            {matching.length === 0 ? labels.empty : format(labels.available, { count: matching.length })}
          </p>
        </div>
      </div>
    )
  }

  const total = session.items.length
  const finished = session.position >= total

  if (finished) {
    const correct = session.results.filter(Boolean).length
    const ratio = total === 0 ? 0 : correct / total
    return (
      <div className="rounded-2xl border border-border bg-surface p-6 text-center sm:p-10">
        <p className="text-sm font-bold tracking-wide text-muted uppercase">{quizLabels.score}</p>
        <p className="mt-2 text-5xl font-extrabold tracking-tight">{Math.round(ratio * 100)}%</p>
        <p className="mt-2 font-semibold">{format(quizLabels.scoreValue, { correct, total })}</p>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">
          {ratio >= 0.66 ? labels.resultGood : labels.resultLow}
        </p>
        <button type="button" onClick={() => setSession(null)} className={buttonClass("primary", "mt-6")}>
          <RotateCcw className="size-4" />
          {quizLabels.restart}
        </button>
      </div>
    )
  }

  const item = session.items[session.position]
  const answered = session.results.length > session.position

  return (
    <div>
      <div className="mb-4 h-2 overflow-hidden rounded-full bg-bg-soft" aria-hidden="true">
        <div
          className="h-full rounded-full bg-accent transition-all"
          style={{ width: `${(session.position / total) * 100}%` }}
        />
      </div>

      <QuestionCard
        key={item.id}
        item={item}
        labels={quizLabels}
        heading={format(quizLabels.question, { current: session.position + 1, total })}
        showLesson
        allowRetry={false}
        onChecked={(correct) =>
          setSession((current) => current && { ...current, results: [...current.results, correct] })
        }
      />

      <div className="mt-4 flex justify-between gap-2">
        <button type="button" onClick={() => setSession(null)} className={buttonClass("ghost")}>
          {quizLabels.restart}
        </button>
        <button
          type="button"
          disabled={!answered}
          onClick={() => setSession((current) => current && { ...current, position: current.position + 1 })}
          className={buttonClass("primary")}
        >
          {session.position + 1 === total ? quizLabels.finish : quizLabels.next}
        </button>
      </div>
    </div>
  )
}
