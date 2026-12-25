import { RotateCcw } from "lucide-react"
import Link from "next/link"

import { RichText } from "@/components/practice/RichText"
import { buttonClass } from "@/components/ui/Button"
import type { Dictionary } from "@/lib/dictionary"
import { focusHeading } from "@/lib/focus-heading"
import { format } from "@/lib/format"
import type { QuizItem } from "@/lib/quiz"

type Props = {
  total: number
  wrong: QuizItem[]
  labels: Dictionary["practice"]
  quizLabels: Dictionary["quiz"]
  onRetry: () => void
  onRestart: () => void
}

const GOOD_RATIO = 0.66

export function PracticeResult({ total, wrong, labels, quizLabels, onRetry, onRestart }: Props) {
  const correct = total - wrong.length
  const ratio = correct / total

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 sm:p-10">
      <div className="text-center">
        <h2 ref={focusHeading} tabIndex={-1} className="scroll-mt-10 outline-none">
          <span className="block text-sm font-bold tracking-wide text-muted uppercase">{quizLabels.score}</span>{" "}
          <span className="mt-2 block text-5xl font-extrabold tracking-tight">{Math.round(ratio * 100)}%</span>
        </h2>
        <p className="mt-2 font-semibold">{format(quizLabels.scoreValue, { correct, total })}</p>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">
          {ratio >= GOOD_RATIO ? labels.resultGood : labels.resultLow}
        </p>
      </div>

      {wrong.length > 0 ? (
        <section aria-labelledby="wrong-questions" className="mt-8">
          <h3 id="wrong-questions" className="font-bold">
            {quizLabels.wrongQuestions}
          </h3>
          <ul className="mt-3 divide-y divide-border rounded-xl border border-border">
            {wrong.map((item) => (
              <li key={item.id} className="px-4 py-3 text-sm leading-6">
                <p>
                  <RichText text={item.question} />
                </p>
                <p className="mt-1 text-xs">
                  {quizLabels.fromLesson}:{" "}
                  <Link href={item.lessonUrl} className="font-semibold text-link underline underline-offset-2">
                    {item.lessonTitle}
                  </Link>
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {wrong.length > 0 ? (
          <button type="button" onClick={onRetry} className={buttonClass("primary")}>
            <RotateCcw className="size-4" />
            {quizLabels.retryWrong}
          </button>
        ) : null}
        <button type="button" onClick={onRestart} className={buttonClass(wrong.length > 0 ? "outline" : "primary")}>
          {quizLabels.restart}
        </button>
      </div>
    </div>
  )
}
