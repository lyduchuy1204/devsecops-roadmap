import { getTrackQuestions, getTracks } from "@/lib/content"
import { isLocale, locales } from "@/lib/i18n"
import { toQuizItem } from "@/lib/quiz"

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export async function GET(_request: Request, context: RouteContext<"/[locale]/questions.json">) {
  const { locale } = await context.params
  if (!isLocale(locale)) {
    return new Response("Not found", { status: 404 })
  }
  const questions = getTracks().flatMap((track) => getTrackQuestions(track))
  return Response.json(questions.map((question) => toQuizItem(question, locale)))
}
