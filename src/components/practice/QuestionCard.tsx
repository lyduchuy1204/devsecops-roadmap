"use client"

import clsx from "clsx"
import { Check, X } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { buttonClass } from "@/components/ui/Button"
import type { Dictionary } from "@/lib/dictionary"
import { isCorrect, type QuizItem } from "@/lib/quiz"

type Props = {
  item: QuizItem
  labels: Dictionary["quiz"]
  heading?: string
  showLesson?: boolean
  onChecked?: (correct: boolean) => void
  allowRetry?: boolean
}

function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/g).map((part, index) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
          <code
            key={index}
            className="rounded border border-border bg-code-bg px-1 py-0.5 font-mono text-[0.85em] break-words"
          >
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        ),
      )}
    </>
  )
}

export function QuestionCard({ item, labels, heading, showLesson = false, onChecked, allowRetry = true }: Props) {
  const [selected, setSelected] = useState<number[]>([])
  const [checked, setChecked] = useState(false)
  const multiple = item.answer.length > 1
  const correct = checked && isCorrect(item, selected)

  function toggle(index: number) {
    if (checked) return
    if (!multiple) {
      setSelected([index])
      return
    }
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

  return (
    <article className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      {heading ? <p className="text-xs font-bold tracking-wide text-muted uppercase">{heading}</p> : null}
      <h3 className="mt-1 text-base leading-7 font-semibold">
        <RichText text={item.question} />
      </h3>
      <p className="mt-1 text-xs text-muted">{multiple ? labels.selectMany : labels.selectOne}</p>

      <ul className="mt-3 space-y-2">
        {item.options.map((option, index) => {
          const isSelected = selected.includes(index)
          const isAnswer = item.answer.includes(index)
          return (
            <li key={index}>
              <button
                type="button"
                role={multiple ? "checkbox" : "radio"}
                aria-checked={isSelected}
                disabled={checked}
                onClick={() => toggle(index)}
                className={clsx(
                  "flex w-full items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm leading-6 transition-colors",
                  !checked && isSelected && "border-primary bg-primary-soft",
                  !checked && !isSelected && "border-border hover:border-primary",
                  checked && isAnswer && "border-success bg-success-soft",
                  checked && !isAnswer && isSelected && "border-danger bg-danger-soft",
                  checked && !isAnswer && !isSelected && "border-border opacity-70",
                )}
              >
                <span
                  className={clsx(
                    "mt-0.5 grid size-5 shrink-0 place-items-center border",
                    multiple ? "rounded" : "rounded-full",
                    isSelected ? "border-primary bg-primary text-primary-fg" : "border-muted",
                    checked && isAnswer && "border-success bg-success text-bg",
                    checked && !isAnswer && isSelected && "border-danger bg-danger text-bg",
                  )}
                >
                  {checked && !isAnswer && isSelected ? (
                    <X className="size-3.5" />
                  ) : isSelected || (checked && isAnswer) ? (
                    <Check className="size-3.5" />
                  ) : null}
                </span>
                <span className="min-w-0 flex-1">
                  <RichText text={option} />
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      {checked ? (
        <div
          className={clsx(
            "mt-4 rounded-lg px-4 py-3 text-sm leading-6",
            correct ? "bg-success-soft" : "bg-danger-soft",
          )}
        >
          <p className={clsx("font-bold", correct ? "text-success" : "text-danger")}>
            {correct ? labels.correct : labels.incorrect}
          </p>
          <p className="mt-1">
            <span className="font-semibold">{labels.explanation}: </span>
            <RichText text={item.explanation} />
          </p>
          {showLesson ? (
            <p className="mt-1.5 text-xs">
              {labels.fromLesson}:{" "}
              <Link href={item.lessonUrl} className="font-semibold text-link underline underline-offset-2">
                {item.lessonTitle}
              </Link>
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-4 flex gap-2">
        {!checked ? (
          <button type="button" onClick={check} disabled={selected.length === 0} className={buttonClass("primary")}>
            {labels.check}
          </button>
        ) : allowRetry && !correct ? (
          <button type="button" onClick={retry} className={buttonClass("outline")}>
            {labels.retry}
          </button>
        ) : null}
      </div>
    </article>
  )
}
