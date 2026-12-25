import type { Locale } from "@/lib/i18n"
import { loadJson } from "@/lib/load-json"
import type { SearchDocument } from "@/lib/search-index"

export function loadSearchDocuments(locale: Locale): Promise<SearchDocument[]> {
  return loadJson<SearchDocument[]>(`/${locale}/search.json`)
}
