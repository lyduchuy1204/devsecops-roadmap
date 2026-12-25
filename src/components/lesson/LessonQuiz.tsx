import { QuestionCard } from "@/components/practice/QuestionCard"
import type { Dictionary } from "@/lib/dictionary"
import type { QuizItem } from "@/lib/quiz"

type Props = {
  items: QuizItem[]
  title: string
  labels: Dictionary["quiz"]
}

export function LessonQuiz({ items, title, labels }: Props) {
  if (items.length === 0) return null

  return (
    <section aria-labelledby="quiz" className="mt-14">
      <h2 id="quiz" className="text-2xl font-bold tracking-tight">
        {title}
      </h2>
      <div className="mt-5 space-y-4">
        {items.map((item) => (
          <QuestionCard key={item.id} item={item} labels={labels} heading="h3" />
        ))}
      </div>
    </section>
  )
}
