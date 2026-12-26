import { BookOpen, ChevronDown, ExternalLink, FlaskConical } from "lucide-react"
import Link from "next/link"
import type { ComponentProps, ReactNode } from "react"

import { Callout, type CalloutType } from "@/components/mdx/Callout"
import { Pre } from "@/components/mdx/CodeBlock"
import { Diagram } from "@/components/mdx/Diagram"
import { Figure } from "@/components/mdx/Figure"
import { Tab, Tabs } from "@/components/mdx/Tabs"
import type { LessonDiagrams } from "@/lib/diagram/load"
import { getDictionary } from "@/lib/dictionary"
import type { Locale } from "@/lib/i18n"
import { labId } from "@/lib/toc"

type HeadingProps = ComponentProps<"h2">

type CalloutProps = {
  type?: CalloutType
  title?: string
  children: ReactNode
}

type FigureProps = Omit<ComponentProps<typeof Figure>, "sourceLabel" | "zoomLabels">

type DiagramProps = {
  name: string
}

type BlockProps = {
  title?: string
  children: ReactNode
}

function linkedHeading(Tag: "h2" | "h3") {
  return function Heading({ id, children, ...props }: HeadingProps) {
    return (
      <Tag id={id} {...props}>
        {id ? <a href={`#${id}`}>{children}</a> : children}
      </Tag>
    )
  }
}

export function getMdxComponents(locale: Locale, diagrams: LessonDiagrams) {
  const labels = getDictionary(locale).lesson
  const zoomLabels = { open: labels.zoom, close: labels.close, zoomIn: labels.zoomIn, zoomOut: labels.zoomOut }
  const calloutTitles: Record<CalloutType, string> = {
    note: labels.note,
    tip: labels.tip,
    warning: labels.warning,
    exam: labels.exam,
  }

  return {
    h2: linkedHeading("h2"),
    h3: linkedHeading("h3"),

    a({ href = "", children, ...props }: ComponentProps<"a">) {
      if (href.startsWith("/")) {
        return <Link href={`/${locale}${href}`}>{children}</Link>
      }
      if (/^https?:\/\//.test(href)) {
        return (
          <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
            {children}
            <ExternalLink className="mb-0.5 ml-0.5 inline size-3.5" aria-hidden="true" />
          </a>
        )
      }
      return (
        <a href={href} {...props}>
          {children}
        </a>
      )
    },

    table(props: ComponentProps<"table">) {
      return (
        <div className="table-wrap">
          <table {...props} />
        </div>
      )
    },

    figure(props: ComponentProps<"figure"> & { "data-rehype-pretty-code-figure"?: string }) {
      if (props["data-rehype-pretty-code-figure"] === undefined) return <figure {...props} />
      return (
        <figure className="code-block overflow-hidden rounded-xl border border-border bg-code-bg">
          {props.children}
        </figure>
      )
    },

    figcaption(props: ComponentProps<"figcaption"> & { "data-rehype-pretty-code-title"?: string }) {
      if (props["data-rehype-pretty-code-title"] === undefined) return <figcaption {...props} />
      return (
        <figcaption className="border-b border-border px-4 py-2 font-mono text-xs font-semibold text-muted">
          {props.children}
        </figcaption>
      )
    },

    pre({ children, className, style }: ComponentProps<"pre">) {
      return (
        <Pre className={className} style={style} copyLabel={labels.copy} copiedLabel={labels.copied}>
          {children}
        </Pre>
      )
    },

    Callout(props: CalloutProps) {
      return <Callout {...props} defaultTitles={calloutTitles} />
    },

    Figure(props: FigureProps) {
      return <Figure {...props} sourceLabel={labels.source} zoomLabels={zoomLabels} />
    },

    Diagram({ name }: DiagramProps) {
      return <Diagram diagram={diagrams[name]} locale={locale} zoomLabels={zoomLabels} />
    },

    Steps({ children }: { children: ReactNode }) {
      return <div className="steps space-y-4">{children}</div>
    },

    Lab({ title, children }: BlockProps) {
      return (
        <section className="rounded-xl border-2 border-dashed border-primary/40 bg-primary-soft/40 p-4 sm:p-5">
          <p className="flex items-center gap-2 text-sm font-bold tracking-wide uppercase">
            <FlaskConical className="size-4 text-link" />
            {labels.lab}
          </p>
          {title ? (
            <h3 id={labId(title)} className="mt-1! text-lg!">
              <a href={`#${labId(title)}`}>{title}</a>
            </h3>
          ) : null}
          <div className="mt-3 space-y-4">{children}</div>
        </section>
      )
    },

    Solution({ title, children }: BlockProps) {
      return (
        <details className="solution group rounded-xl border border-border bg-surface">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-sm font-bold [&::-webkit-details-marker]:hidden">
            {title ?? labels.solution}
            <ChevronDown className="size-4 text-muted transition-transform group-open:rotate-180" />
          </summary>
          <div className="space-y-4 border-t border-border p-4">{children}</div>
        </details>
      )
    },

    More({ title, children }: BlockProps) {
      return (
        <details className="group rounded-xl border border-border bg-bg-soft">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm [&::-webkit-details-marker]:hidden">
            <BookOpen className="size-4 shrink-0 text-muted" aria-hidden="true" />
            <span className="grow">
              <span className="text-muted">{labels.more}: </span>
              <span className="font-bold">{title}</span>
            </span>
            <ChevronDown className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
          </summary>
          <div className="space-y-4 border-t border-border p-4">{children}</div>
        </details>
      )
    },

    Tabs,
    Tab,
  }
}
