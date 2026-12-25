import "server-only"

import { evaluate } from "@mdx-js/mdx"
import * as runtime from "react/jsx-runtime"
import rehypePrettyCode, { type Options as PrettyCodeOptions } from "rehype-pretty-code"
import rehypeSlug from "rehype-slug"
import remarkGfm from "remark-gfm"

import { getMdxComponents } from "@/components/mdx"
import type { LessonDiagrams } from "@/lib/diagram/load"
import type { Locale } from "@/lib/i18n"
import { remarkMermaid } from "@/lib/remark-mermaid"

const prettyCodeOptions: PrettyCodeOptions = {
  theme: { light: "github-light", dark: "github-dark-dimmed" },
  keepBackground: false,
  defaultLang: "plaintext",
}

export async function renderMdx(source: string, locale: Locale, diagrams: LessonDiagrams) {
  "use cache"

  const { default: Content } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkGfm, remarkMermaid],
    rehypePlugins: [rehypeSlug, [rehypePrettyCode, prettyCodeOptions]],
  })

  return <Content components={getMdxComponents(locale, diagrams)} />
}
