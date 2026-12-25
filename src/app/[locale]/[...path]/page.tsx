import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { notFoundMetadata } from "@/lib/metadata"

type Props = PageProps<"/[locale]/[...path]">

export const instant = false

export function generateStaticParams() {
  return [{ path: ["404"] }]
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return notFoundMetadata(locale)
}

export default function UnknownPage() {
  notFound()
}
