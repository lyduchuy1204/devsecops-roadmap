import { isLocale, locales } from "@/lib/i18n"
import { buildSearchIndex } from "@/lib/search-index"

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export async function GET(_request: Request, context: RouteContext<"/[locale]/search.json">) {
  const { locale } = await context.params
  if (!isLocale(locale)) {
    return new Response("Not found", { status: 404 })
  }
  return Response.json(buildSearchIndex(locale))
}
