import { arrowHead, roundedPath, shortenEnd, type Box, type Point } from "./geometry.ts"
import type { SequenceDiagram, SequenceEntry, SequenceFrame } from "./schema.ts"
import { centerOf, rectangle, resolveText, textBlock, type DiagramLocale, type Scene, type Shape } from "./shapes.ts"
import { layoutText, textHeight, textWidth, type TextLine } from "./text.ts"

type Message = Extract<SequenceEntry, { from: string }>
type Note = Extract<SequenceEntry, { over: string[] }>

type Actor = {
  id: string
  kind: string
  box: Box
  label: TextLine[]
  detail: TextLine[]
}

const MARGIN = 16
const ACTOR_GAP = 16
const MAX_ACTOR_WIDTH = 168
const ACTOR_PADDING = 10
const FIRST_STEP_GAP = 20
const STEP_GAP = 16
const LABEL_GAP = 6
const MIN_LABEL_WIDTH = 132
const SELF_WIDTH = 32
const SELF_HEIGHT = 24
const FRAME_PADDING = 28

class SequenceCanvas {
  readonly actors: Map<string, Actor>
  readonly problems: string[] = []
  private readonly lines: Shape[] = []
  private readonly frames: Shape[] = []
  private readonly labels: Shape[] = []
  private readonly diagram: SequenceDiagram
  private readonly locale: DiagramLocale
  private cursor: number
  private insideFrame = false

  constructor(diagram: SequenceDiagram, locale: DiagramLocale) {
    this.diagram = diagram
    this.locale = locale
    this.actors = this.placeActors()
    this.cursor = Math.max(...[...this.actors.values()].map(({ box }) => box.y + box.height)) + FIRST_STEP_GAP
  }

  private placeActors() {
    const { actors, width } = this.diagram
    const column = (width - MARGIN * 2) / actors.length
    const boxWidth = Math.min(MAX_ACTOR_WIDTH, column - ACTOR_GAP)
    const texts = actors.map((actor) => ({
      actor,
      label: layoutText(resolveText(actor.label, this.locale), "label", boxWidth - ACTOR_PADDING * 2),
      detail: actor.detail
        ? layoutText(resolveText(actor.detail, this.locale), "detail", boxWidth - ACTOR_PADDING * 2)
        : [],
    }))
    const height = Math.max(48, ...texts.map(({ label, detail }) => textHeight(label) + textHeight(detail) + 16))
    return new Map(
      texts.map(({ actor, label, detail }, index) => {
        const center = MARGIN + column * (index + 0.5)
        const box = { x: Math.round(center - boxWidth / 2), y: MARGIN, width: Math.round(boxWidth), height }
        if (textWidth([...label, ...detail]) > boxWidth - ACTOR_PADDING) {
          this.problems.push(`text of actor "${actor.id}" is too wide`)
        }
        return [actor.id, { id: actor.id, kind: actor.kind, box, label, detail }]
      }),
    )
  }

  private lifeline(id: string) {
    const actor = this.actors.get(id)
    if (!actor) throw new Error(`unknown actor "${id}"`)
    return centerOf(actor.box).x
  }

  private mask(box: Box) {
    return rectangle(box, this.insideFrame ? "diagram-mask diagram-mask-zone" : "diagram-mask", 4)
  }

  private addLabel(lines: TextLine[], center: Point) {
    const box = {
      x: center.x - textWidth(lines) / 2 - 4,
      y: center.y - textHeight(lines) / 2,
      width: textWidth(lines) + 8,
      height: textHeight(lines),
    }
    if (box.x < 2 || box.x + box.width > this.diagram.width - 2) {
      this.problems.push(`label "${lines[0].text}" leaves the canvas`)
    }
    this.labels.push(this.mask(box), ...textBlock(lines, center, "diagram-edge-label"))
  }

  private addMessage(message: Message) {
    const start = this.lifeline(message.from)
    const end = this.lifeline(message.to)
    const text = resolveText(message.label, this.locale)
    const edge = `diagram-edge diagram-edge-${message.style}`
    const arrow = `diagram-arrow diagram-arrow-${message.style}`

    if (start === end) {
      const lines = layoutText(text, "detail", 190)
      const height = Math.max(SELF_HEIGHT, textHeight(lines))
      const onRight = start + SELF_WIDTH + 8 + textWidth(lines) < this.diagram.width - 4
      const direction = onRight ? 1 : -1
      const top = this.cursor + (height - SELF_HEIGHT) / 2
      const points = [
        { x: start, y: top },
        { x: start + SELF_WIDTH * direction, y: top },
        { x: start + SELF_WIDTH * direction, y: top + SELF_HEIGHT },
        { x: start, y: top + SELF_HEIGHT },
      ]
      this.lines.push({ tag: "path", className: edge, d: roundedPath(shortenEnd(points)) })
      this.lines.push({ tag: "path", className: arrow, d: arrowHead(points[3], points[2]) })
      const x = start + direction * (SELF_WIDTH + 8 + textWidth(lines) / 2)
      this.addLabel(lines, { x, y: this.cursor + height / 2 })
      this.cursor += height + STEP_GAP
      return
    }

    const span = Math.abs(end - start)
    const lines = layoutText(text, "detail", Math.max(MIN_LABEL_WIDTH, span - 24))
    const height = textHeight(lines)
    this.addLabel(lines, { x: (start + end) / 2, y: this.cursor + height / 2 })
    const y = this.cursor + height + LABEL_GAP
    const points = [
      { x: start, y },
      { x: end, y },
    ]
    this.lines.push({ tag: "path", className: edge, d: roundedPath(shortenEnd(points)) })
    this.lines.push({ tag: "path", className: arrow, d: arrowHead(points[1], points[0]) })
    this.cursor = y + STEP_GAP
  }

  private addNote(note: Note) {
    const centers = note.over.map((id) => this.lifeline(id))
    const center = centers.reduce((total, x) => total + x, 0) / centers.length
    const span = Math.max(...centers) - Math.min(...centers)
    const lines = layoutText(resolveText(note.note, this.locale), "detail", Math.max(170, span))
    const width = Math.max(textWidth(lines) + 24, span + 40)
    const height = textHeight(lines) + 16
    const x = Math.min(Math.max(center - width / 2, 4), this.diagram.width - width - 4)
    const box = { x: Math.round(x), y: this.cursor, width: Math.round(width), height }
    this.labels.push(rectangle(box, "diagram-note", 6), ...textBlock(lines, centerOf(box)))
    this.cursor += height + STEP_GAP
  }

  private addEntry(entry: SequenceEntry) {
    if ("note" in entry) this.addNote(entry)
    else this.addMessage(entry)
  }

  private frameBounds(entries: SequenceEntry[]) {
    const ids = entries.flatMap((entry) => ("note" in entry ? entry.over : [entry.from, entry.to]))
    const centers = ids.map((id) => this.lifeline(id))
    const left = Math.max(6, Math.min(...centers) - FRAME_PADDING - 36)
    const right = Math.min(this.diagram.width - 6, Math.max(...centers) + FRAME_PADDING + 36)
    return { left, right }
  }

  private addGuard(text: string, left: number, offset: number) {
    const lines = layoutText(text, "detail", 300)
    const width = textWidth(lines)
    const height = textHeight(lines)
    const mask = this.mask({ x: left + offset - 2, y: this.cursor + 10 - height / 2, width: width + 4, height })
    this.labels.push(mask, ...textBlock(lines, { x: left + offset + width / 2, y: this.cursor + 10 }))
  }

  private addFrame(frame: SequenceFrame) {
    const branches = [...frame.steps, ...(frame.otherwise?.steps ?? [])]
    const { left, right } = this.frameBounds(branches)
    const top = this.cursor
    this.insideFrame = true
    const name = frame.frame.toUpperCase()
    this.frames.push(rectangle({ x: left, y: top, width: 44, height: 20 }, "diagram-frame-tab", 4))
    this.frames.push(...textBlock([{ text: name, style: "code" }], { x: left + 22, y: top + 10 }))
    this.addGuard(resolveText(frame.label, this.locale), left, 54)
    this.cursor += 32
    frame.steps.forEach((entry) => this.addEntry(entry))

    if (frame.otherwise) {
      this.frames.push({ tag: "path", className: "diagram-divider", d: `M${left + 8} ${this.cursor}H${right - 8}` })
      this.cursor += 8
      this.addGuard(resolveText(frame.otherwise.label, this.locale), left, 12)
      this.cursor += 28
      frame.otherwise.steps.forEach((entry) => this.addEntry(entry))
    }
    this.insideFrame = false
    const height = this.cursor - top
    this.frames.unshift(rectangle({ x: left, y: top, width: right - left, height }, "diagram-frame", 6))
    this.cursor += STEP_GAP
  }

  draw(): Scene {
    for (const step of this.diagram.steps) {
      if ("frame" in step) this.addFrame(step)
      else this.addEntry(step)
    }
    const bottom = Math.round(this.cursor)
    const actors = [...this.actors.values()]
    const lifelines = actors.map(({ box }): Shape => {
      const { x } = centerOf(box)
      return { tag: "path", className: "diagram-lifeline", d: `M${x} ${box.y + box.height}V${bottom}` }
    })
    const heads = actors.flatMap(({ box, kind, label, detail }) => {
      const center = centerOf(box)
      return [
        rectangle(box, `diagram-node diagram-${kind}`, 8),
        ...textBlock(label, { x: center.x, y: center.y - textHeight(detail) / 2 }),
        ...textBlock(detail, { x: center.x, y: center.y + textHeight(label) / 2 }),
      ]
    })
    return {
      width: this.diagram.width,
      height: bottom + MARGIN / 2,
      shapes: [...this.frames, ...lifelines, ...heads, ...this.lines, ...this.labels],
    }
  }
}

export function drawSequence(diagram: SequenceDiagram, locale: DiagramLocale): Scene {
  return new SequenceCanvas(diagram, locale).draw()
}

export function checkSequence(diagram: SequenceDiagram, locale: DiagramLocale) {
  const canvas = new SequenceCanvas(diagram, locale)
  canvas.draw()
  return canvas.problems
}
