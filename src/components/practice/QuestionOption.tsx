import clsx from "clsx"
import { Check, X } from "lucide-react"

import { RichText } from "@/components/practice/RichText"

export type OptionState = "idle" | "selected" | "correct" | "wrong" | "dimmed"

type Props = {
  type: "radio" | "checkbox"
  name: string
  text: string
  note: string
  state: OptionState
  selected: boolean
  disabled: boolean
  onSelect: () => void
}

const boxStyles: Record<OptionState, string> = {
  idle: "cursor-pointer border-border-control hover:border-primary",
  selected: "cursor-pointer border-primary bg-primary-soft",
  correct: "border-success bg-success-soft",
  wrong: "border-danger bg-danger-soft",
  dimmed: "border-border opacity-70",
}

const markStyles: Record<OptionState, string> = {
  idle: "border-border-control",
  selected: "border-primary bg-primary text-primary-fg",
  correct: "border-success bg-success text-bg",
  wrong: "border-danger bg-danger text-bg",
  dimmed: "border-border-control",
}

const icons: Record<OptionState, typeof Check | null> = {
  idle: null,
  selected: Check,
  correct: Check,
  wrong: X,
  dimmed: null,
}

export function QuestionOption({ type, name, text, note, state, selected, disabled, onSelect }: Props) {
  const Icon = icons[state]

  return (
    <label
      className={clsx(
        "relative flex items-start gap-3 rounded-lg border px-3.5 py-2.5 text-sm leading-6 outline-focus transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2",
        boxStyles[state],
      )}
    >
      <input type={type} name={name} checked={selected} disabled={disabled} onChange={onSelect} className="sr-only" />
      <span
        aria-hidden="true"
        className={clsx(
          "mt-0.5 grid size-5 shrink-0 place-items-center border",
          type === "checkbox" ? "rounded" : "rounded-full",
          markStyles[state],
        )}
      >
        {Icon ? <Icon className="size-3.5" /> : null}
      </span>
      <span className="min-w-0 flex-1">
        <RichText text={text} />
        {note ? <span className="sr-only"> ({note})</span> : null}
      </span>
    </label>
  )
}
