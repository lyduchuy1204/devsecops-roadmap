import type { SelectOption } from "@/components/ui/Select"
import type { QuizItem } from "@/lib/quiz"

export const ALL = "all"
export const SESSION_SIZES = [10, 20, 40]

export type ModuleOption = SelectOption & {
  total: number
  examTotals: Record<string, number>
}

export type PracticeFilter = {
  exam: string
  moduleId: string
  size: number
}

export function matchingCount(modules: ModuleOption[], filter: PracticeFilter): number {
  return modules
    .filter((item) => filter.moduleId === ALL || item.value === filter.moduleId)
    .reduce((count, item) => count + (filter.exam === ALL ? item.total : (item.examTotals[filter.exam] ?? 0)), 0)
}

function shuffle<T>(list: T[]): T[] {
  return list
    .map((value) => ({ value, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ value }) => value)
}

export function pickQuestions(items: QuizItem[], filter: PracticeFilter): QuizItem[] {
  const matching = items.filter(
    (item) =>
      (filter.exam === ALL || item.exams.includes(filter.exam)) &&
      (filter.moduleId === ALL || item.moduleId === filter.moduleId),
  )
  return shuffle(matching).slice(0, filter.size)
}
