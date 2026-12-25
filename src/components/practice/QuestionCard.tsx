"use client"

import { useId, useState } from "react"

import { QuestionFeedback } from "@/components/practice/QuestionFeedback"
import { QuestionOption, type OptionState } from "@/components/practice/QuestionOption"
import { RichText } from "@/components/practice/RichText"
import { buttonClass } from "@/components/ui/Button"
import type { Dictionary } from "@/lib/dictionary"
import { focusHeading } from "@/lib/focus-heading"
import { isCorrect, type QuizItem } from "@/lib/quiz"

type Props = {
  item: QuizItem
  labels: Dictionary["quiz"]
  heading: "h2" | "h3"
  progress?: string
  focusOnMount?: boolean
  showLesson?: boolean
  allowRetry?: boolean
  onChecked?: (correct: boolean) => void
}

function optionState(checked: boolean, selected: boolean, answer: boolean): OptionState {
  if (!checked) return selected ? "selected" : "idle"
  if (answer) return "correct"
  return selected ? "wrong" : "dimmed"
}

export function QuestionCard({
  item,
  labels,
  heading: Heading,
  progress,
  focusOnMount = false,
  showLesson = false,
  allowRetry = true,
  onChecked,
}: Props) {
  const id = useId()
  const [selected, setSelected] = useState<number[]>([])
  const [checked, setChecked] = useState(false)
  const multiple = item.answer.length > 1

  function select(index: number) {
    if (!multiple) return setSelected([index])
    setSelected((current) =>
      current.includes(index) ? current.filter((value) => value !== index) : [...current, index],
    )
  }

  function check() {
    setChecked(true)
    onChecked?.(isCorrect(item, selected))
  }

  function retry() {
    setSelected([])
    setChecked(false)
  }

  function noteFor(index: number): string {
    if (!checked) return ""
    const notes = [
      selected.includes(index) ? labels.yourAnswer : null,
      item.answer.includes(index) ? labels.correctAnswer : null,
    ]
    return notes.filter(Boolean).join(", ")
  }

  return (
    <article className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <fieldset aria-describedby={`${id}-hint`} className="min-w-0">
        <legend className="w-full">
          <Heading
            ref={focusOnMount ? focusHeading : undefined}
            tabIndex={focusOnMount ? -1 : undefined}
            className="scroll-mt-6 text-base leading-7 font-semibold outline-none"
          >
            {progress ? (
              <span className="mb-1 block text-xs font-bold tracking-wide text-muted uppercase">{progress}</span>
            ) : null}{" "}
            <RichText text={item.question} />
          </Heading>
        </legend>
        <p id={`${id}-hint`} className="mt-1 text-xs text-muted">
          {multiple ? labels.selectMany : labels.selectOne}
        </p>

        <div className="mt-3 space-y-2">
          {item.options.map((option, index) => {
            const isSelected = selected.includes(index)
            return (
              <QuestionOption
                key={index}
                type={multiple ? "checkbox" : "radio"}
                name={id}
                text={option}
                note={noteFor(index)}
                state={optionState(checked, isSelected, item.answer.includes(index))}
                selected={isSelected}
                disabled={checked}
                onSelect={() => select(index)}
              />
            )
          })}
        </div>
      </fieldset>

      <QuestionFeedback
        item={item}
        labels={labels}
        result={checked ? (isCorrect(item, selected) ? "correct" : "incorrect") : null}
        showLesson={showLesson}
      />

      {checked && !allowRetry ? null : (
        <button
          type="button"
          onClick={checked ? retry : check}
          disabled={selected.length === 0}
          className={buttonClass(checked ? "outline" : "primary", "mt-4")}
        >
          {checked ? labels.retry : labels.check}
        </button>
      )}
    </article>
  )
}
