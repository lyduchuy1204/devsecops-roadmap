import { NotFoundMessage } from "@/components/layout/NotFoundMessage"
import { getDictionary } from "@/lib/dictionary"

export default function NotFound() {
  return <NotFoundMessage texts={{ en: getDictionary("en").notFound, vi: getDictionary("vi").notFound }} />
}
