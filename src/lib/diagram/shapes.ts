import type { Box, Point } from "./geometry.ts"
import type { DiagramText } from "./schema.ts"
import { lineHeights, textHeight, type TextLine } from "./text.ts"

export type DiagramLocale = "en" | "vi"

export type Shape =
  | { tag: "rect"; className: string; x: number; y: number; width: number; height: number; rx: number }
  | { tag: "path"; className: string; d: string }
  | { tag: "circle"; className: string; cx: number; cy: number; r: number }
  | { tag: "text"; className: string; x: number; y: number; textAnchor: "start" | "middle"; text: string }

export type Scene = {
  width: number
  height: number
  shapes: Shape[]
}

const BASELINE_RATIO = 0.72

export function resolveText(text: DiagramText, locale: DiagramLocale) {
  return typeof text === "string" ? text : text[locale]
}

export function rectangle(box: Box, className: string, rx: number): Shape {
  return { tag: "rect", className, x: box.x, y: box.y, width: box.width, height: box.height, rx }
}

export function textBlock(lines: TextLine[], center: Point, className = ""): Shape[] {
  let top = center.y - textHeight(lines) / 2
  return lines.map((line) => {
    const y = Math.round((top + lineHeights[line.style] * BASELINE_RATIO) * 10) / 10
    top += lineHeights[line.style]
    return {
      tag: "text",
      className: `diagram-${line.style} ${className}`.trim(),
      x: Math.round(center.x * 10) / 10,
      y,
      textAnchor: "middle",
      text: line.text,
    }
  })
}

export function centerOf(box: Box): Point {
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}
