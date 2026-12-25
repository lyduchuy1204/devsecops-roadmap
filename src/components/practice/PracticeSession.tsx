import { useState } from "react"

import { QuestionCard } from "@/components/practice/QuestionCard"
import { buttonClass } from "@/components/ui/Button"
import type { Dictionary } from "@/lib/dictionary"
import { format } from "@/lib/format"
import type { QuizItem } from "@/lib/quiz"

type Props = {
  items: QuizItem[]
  labels: Dictionary["quiz"]
  onFinish: (wrong: QuizItem[]) => void
  onExit: () => void
}

function focusWithoutScroll(element: HTMLElement | null) {
  element?.focus({ preventScroll: true })
}

export function PracticeSession({ items, labels, onFinish, onExit }: Props) {
  const [results, setResults] = useState<boolean[]>([])
  const [position, setPosition] = useState(0)
  const item = items[position]
  const answered = results.length > position
  const last = position + 1 === items.length

  function next() {
    if (last) onFinish(items.filter((_, index) => !results[index]))
    else setPosition(position + 1)
  }

  return (
    <div>
      <div className="mb-4 h-2 overflow-hidden rounded-full bg-bg-soft" aria-hidden="true">
        <div
          className="h-full rounded-full bg-accent transition-all"
          style={{ width: `${(position / items.length) * 100}%` }}
        />
      </div>

      <QuestionCard
        key={item.id}
        item={item}
        labels={labels}
        heading="h2"
        progress={format(labels.question, { current: position + 1, total: items.length })}
        focusOnMount
        showLesson
        allowRetry={false}
        onChecked={(correct) => setResults([...results, correct])}
      />

      <div className="mt-4 flex justify-between gap-2">
        <button type="button" onClick={onExit} className={buttonClass("ghost")}>
          {labels.restart}
        </button>
        {answered ? (
          <button ref={focusWithoutScroll} type="button" onClick={next} className={buttonClass("primary")}>
            {last ? labels.finish : labels.next}
          </button>
        ) : null}
      </div>
    </div>
  )
}
