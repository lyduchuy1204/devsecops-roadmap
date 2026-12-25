import { checkFlow, drawFlow } from "./flow.ts"
import type { Diagram } from "./schema.ts"
import { checkSequence, drawSequence } from "./sequence.ts"
import type { DiagramLocale, Scene } from "./shapes.ts"

export { diagramSchema, type Diagram } from "./schema.ts"
export type { DiagramLocale, Scene, Shape } from "./shapes.ts"

export function drawDiagram(diagram: Diagram, locale: DiagramLocale): Scene {
  return diagram.type === "flow" ? drawFlow(diagram, locale) : drawSequence(diagram, locale)
}

export function checkDiagram(diagram: Diagram, locale: DiagramLocale): string[] {
  return diagram.type === "flow" ? checkFlow(diagram, locale) : checkSequence(diagram, locale)
}
