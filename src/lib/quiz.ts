import type { Question } from "@/lib/content"
import type { Locale } from "@/lib/i18n"

export type QuizItem = {
  id: string
  question: string
  options: string[]
  answer: number[]
  explanation: string
  lessonTitle: string
  lessonUrl: string
  moduleSlug: string
  exams: string[]
}

export function toQuizItem(question: Question, locale: Locale): QuizItem {
  return {
    id: question.id,
    question: question.question[locale],
    options: question.options.map((option) => option[locale]),
    answer: question.answer,
    explanation: question.explanation[locale],
    lessonTitle: question.lessonTitle[locale],
    lessonUrl: `/${locale}${question.lessonPath}`,
    moduleSlug: question.moduleSlug,
    exams: question.exams,
  }
}

export function isCorrect(item: QuizItem, selected: number[]): boolean {
  return selected.length === item.answer.length && item.answer.every((index) => selected.includes(index))
}
