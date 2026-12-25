import { ZoomDialog, type ZoomLabels } from "@/components/mdx/ZoomDialog"
import { drawDiagram, type Diagram as DiagramData, type Shape } from "@/lib/diagram"
import type { Locale } from "@/lib/i18n"

type DrawingProps = {
  diagram: DiagramData
  locale: Locale
}

type Props = DrawingProps & {
  zoomLabels: ZoomLabels
}

const MIN_SCALE = 0.8

function DiagramShape({ shape }: { shape: Shape }) {
  if (shape.tag === "text") {
    const { tag: Tag, text, ...attributes } = shape
    return <Tag {...attributes}>{text}</Tag>
  }
  const { tag: Tag, ...attributes } = shape
  return <Tag {...(attributes as Record<string, string | number>)} />
}

function DiagramDrawing({ diagram, locale }: DrawingProps) {
  const { width, height, shapes } = drawDiagram(diagram, locale)
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      role="img"
      aria-label={`${diagram.title[locale]}. ${diagram.description[locale]}`}
      className="diagram"
    >
      {shapes.map((shape, index) => (
        <DiagramShape key={index} shape={shape} />
      ))}
    </svg>
  )
}

export function Diagram({ diagram, locale, zoomLabels }: Props) {
  const { width } = drawDiagram(diagram, locale)
  const drawing = <DiagramDrawing diagram={diagram} locale={locale} />

  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="thin-scrollbar overflow-x-auto p-4 sm:p-6">
        <div className="mx-auto" style={{ maxWidth: width, minWidth: Math.round(width * MIN_SCALE) }}>
          {drawing}
        </div>
      </div>
      <figcaption className="flex items-center gap-3 border-t border-border bg-bg-soft py-2 pr-2 pl-4 text-sm font-medium">
        <span className="flex-1">{diagram.title[locale]}</span>
        <ZoomDialog title={diagram.title[locale]} labels={zoomLabels} contentWidth={width} trigger="inline">
          {drawing}
        </ZoomDialog>
      </figcaption>
    </figure>
  )
}
