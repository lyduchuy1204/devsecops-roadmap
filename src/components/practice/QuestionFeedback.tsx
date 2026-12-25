import clsx from "clsx"
import Link from "next/link"

import { RichText } from "@/components/practice/RichText"
import type { Dictionary } from "@/lib/dictionary"
import type { QuizItem } from "@/lib/quiz"

type Result = "correct" | "incorrect"

type Props = {
  item: QuizItem
  labels: Dictionary["quiz"]
  result: Result | null
  showLesson: boolean
}

const boxStyles: Record<Result, string> = {
  correct: "bg-success-soft",
  incorrect: "bg-danger-soft",
}

const titleStyles: Record<Result, string> = {
  correct: "text-success",
  incorrect: "text-danger",
}

export function QuestionFeedback({ item, labels, result, showLesson }: Props) {
  return (
    <div role="status">
      {result ? (
        <div className={clsx("mt-4 rounded-lg px-4 py-3 text-sm leading-6", boxStyles[result])}>
          <p className={clsx("font-bold", titleStyles[result])}>{labels[result]}</p>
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
    </div>
  )
}
