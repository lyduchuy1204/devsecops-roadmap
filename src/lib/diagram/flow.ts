import {
  arrowHead,
  boxesOverlap,
  crossingOf,
  isHorizontal,
  portOf,
  roundedPath,
  routeBetween,
  segmentBox,
  segmentLength,
  segmentsOf,
  shortenEnd,
  type Box,
  type Point,
  type Segment,
  type Side,
} from "./geometry.ts"
import type { DiagramEdge, DiagramNode, FlowDiagram } from "./schema.ts"
import { centerOf, rectangle, resolveText, textBlock, type DiagramLocale, type Scene, type Shape } from "./shapes.ts"
import { layoutText, textHeight, textWidth, type TextLine } from "./text.ts"

type PlacedNode = {
  node: DiagramNode
  box: Box
  label: TextLine[]
  detail: TextLine[]
  textLimit: number
}

type PlacedLabel = {
  box: Box
  lines: TextLine[]
  inZone?: boolean
}

type PlacedEdge = {
  edge: DiagramEdge
  points: Point[]
  segments: Segment[]
  hops: Point[]
  label: PlacedLabel | null
}

type FlowLayout = {
  diagram: FlowDiagram
  zoneLabels: PlacedLabel[]
  nodes: Map<string, PlacedNode>
  edges: PlacedEdge[]
}

const NODE_PADDING = 12
const LABEL_GAP = 6
const MASK_PADDING = 4
const EDGE_MARGIN = 4
const PORT_GAP = 12
const CROSSING_MARGIN = 10
const DECISION_TEXT_RATIO = 0.62
const DIAMOND_LINE_SLACK = 4
const MAX_FOCAL_NODES = 2

const roundKinds = new Set(["start", "end"])

function placeNode(node: DiagramNode, locale: DiagramLocale): PlacedNode {
  const textLimit = node.kind === "decision" ? node.width * DECISION_TEXT_RATIO : node.width - NODE_PADDING * 2
  const { x, y, width, height } = node
  return {
    node,
    box: { x, y, width, height },
    label: node.label ? layoutText(resolveText(node.label, locale), "label", textLimit) : [],
    detail: node.detail ? layoutText(resolveText(node.detail, locale), "detail", textLimit) : [],
    textLimit,
  }
}

function resolvePort(reference: string, nodes: Map<string, PlacedNode>) {
  const [, id, side, ratio] = /^(.+)\.(top|right|bottom|left)(?::(.+))?$/.exec(reference) ?? []
  const placed = nodes.get(id)
  if (!placed) throw new Error(`unknown node "${id}" in edge port "${reference}"`)
  return portOf(placed.box, side as Side, ratio ? Number(ratio) : 0.5)
}

function placeEdgeLabel(edge: DiagramEdge, segments: Segment[], locale: DiagramLocale): PlacedLabel | null {
  if (!edge.label) return null
  const lines = layoutText(resolveText(edge.label, locale), "detail", edge.labelWidth)
  const width = Math.ceil(textWidth(lines)) + MASK_PADDING * 2
  const height = textHeight(lines) + MASK_PADDING
  if (edge.labelAt) {
    const [x, y] = edge.labelAt
    return { lines, box: { x: x - width / 2, y: y - height / 2, width, height } }
  }

  const longest = segments.reduce((best, segment) => (segmentLength(segment) > segmentLength(best) ? segment : best))
  const middle = { x: (longest.start.x + longest.end.x) / 2, y: (longest.start.y + longest.end.y) / 2 }
  const side = edge.labelSide ?? (isHorizontal(longest) ? "above" : "right")
  const offsets = {
    above: { x: middle.x - width / 2, y: middle.y - LABEL_GAP - height },
    below: { x: middle.x - width / 2, y: middle.y + LABEL_GAP },
    left: { x: middle.x - LABEL_GAP - width, y: middle.y - height / 2 },
    right: { x: middle.x + LABEL_GAP, y: middle.y - height / 2 },
  }
  return { lines, box: { ...offsets[side], width, height } }
}

function addHops(edges: PlacedEdge[]) {
  edges.forEach((first, index) => {
    for (const second of edges.slice(index + 1)) {
      for (const a of first.segments) {
        for (const b of second.segments) {
          const crossing = crossingOf(a, b)
          if (!crossing) continue
          const firstYields = first.edge.style === "dashed" && second.edge.style !== "dashed"
          const target = firstYields ? first : second
          target.hops.push(crossing)
        }
      }
    }
  })
}

function layoutFlow(diagram: FlowDiagram, locale: DiagramLocale): FlowLayout {
  const nodes = new Map(diagram.nodes.map((node) => [node.id, placeNode(node, locale)]))
  const edges = diagram.edges.map((edge): PlacedEdge => {
    const via = edge.via.map(([x, y]) => ({ x, y }))
    const points = routeBetween(resolvePort(edge.from, nodes), resolvePort(edge.to, nodes), via)
    const segments = segmentsOf(points)
    const label = placeEdgeLabel(edge, segments, locale)
    const inZone = diagram.zones.some((zone) => zone.kind === "zone" && label && boxesOverlap(label.box, zone))
    return { edge, points, segments, hops: [], label: label && { ...label, inZone } }
  })
  addHops(edges)

  const zoneLabels = diagram.zones.flatMap((zone) => {
    if (!zone.label) return []
    const lines = layoutText(resolveText(zone.label, locale), "detail", zone.width - 24)
    return [{ lines, box: { x: zone.x + 12, y: zone.y + 8, width: textWidth(lines), height: textHeight(lines) } }]
  })
  return { diagram, zoneLabels, nodes, edges }
}

function drawNode({ node, box, label, detail }: PlacedNode): Shape[] {
  const className = `diagram-node diagram-${node.kind}`
  const center = centerOf(box)
  if (roundKinds.has(node.kind)) {
    const r = Math.min(box.width, box.height) / 2
    const outer: Shape = { tag: "circle", className, cx: center.x, cy: center.y, r }
    return node.kind === "start"
      ? [outer]
      : [outer, { tag: "circle", className: "diagram-end-core", cx: center.x, cy: center.y, r: r - 4 }]
  }

  const right = box.x + box.width
  const bottom = box.y + box.height
  const outline: Shape =
    node.kind === "decision"
      ? {
          tag: "path",
          className,
          d: `M${center.x} ${box.y}L${right} ${center.y}L${center.x} ${bottom}L${box.x} ${center.y}Z`,
        }
      : rectangle(box, className, 8)
  const shift = textHeight(detail) / 2
  return [
    outline,
    ...textBlock(label, { x: center.x, y: center.y - shift }),
    ...textBlock(detail, { x: center.x, y: center.y + textHeight(label) / 2 }),
  ]
}

function drawEdge({ edge, points, hops }: PlacedEdge): Shape[] {
  const className = `diagram-edge diagram-edge-${edge.style}`
  const reversed = [...points].reverse()
  const withoutTip = edge.arrow === "none" ? points : shortenEnd(points)
  const line = edge.arrow === "both" ? shortenEnd([...withoutTip].reverse()).reverse() : withoutTip
  const shapes: Shape[] = [{ tag: "path", className, d: roundedPath(line, hops) }]
  const arrowClass = `diagram-arrow diagram-arrow-${edge.style}`
  if (edge.arrow !== "none") {
    shapes.push({ tag: "path", className: arrowClass, d: arrowHead(reversed[0], reversed[1]) })
  }
  if (edge.arrow === "both") shapes.push({ tag: "path", className: arrowClass, d: arrowHead(points[0], points[1]) })
  return shapes
}

function drawLabel({ box, lines, inZone }: PlacedLabel): Shape[] {
  const mask = inZone ? "diagram-mask diagram-mask-zone" : "diagram-mask"
  return [rectangle(box, mask, 4), ...textBlock(lines, centerOf(box), "diagram-edge-label")]
}

export function drawFlow(diagram: FlowDiagram, locale: DiagramLocale): Scene {
  const layout = layoutFlow(diagram, locale)
  const zones = diagram.zones.map((zone) => rectangle(zone, `diagram-${zone.kind}`, 12))
  const zoneLabels = layout.zoneLabels.flatMap(({ box, lines }) =>
    textBlock(lines, centerOf(box), "diagram-zone-label"),
  )
  return {
    width: diagram.width,
    height: diagram.height,
    shapes: [
      ...zones,
      ...zoneLabels,
      ...layout.edges.flatMap(drawEdge),
      ...[...layout.nodes.values()].flatMap(drawNode),
      ...layout.edges.flatMap((edge) => (edge.label ? drawLabel(edge.label) : [])),
    ],
  }
}

const insideCanvas = (box: Box, diagram: FlowDiagram) =>
  box.x >= EDGE_MARGIN &&
  box.y >= EDGE_MARGIN &&
  box.x + box.width <= diagram.width - EDGE_MARGIN &&
  box.y + box.height <= diagram.height - EDGE_MARGIN

const contains = (outer: Box, inner: Box) =>
  inner.x >= outer.x &&
  inner.y >= outer.y &&
  inner.x + inner.width <= outer.x + outer.width &&
  inner.y + inner.height <= outer.y + outer.height

function crossesDiamond({ box, label, detail }: PlacedNode) {
  const lines = [...label, ...detail]
  let top = -textHeight(lines) / 2
  return lines.some((line) => {
    const height = textHeight([line])
    const farEdge = Math.max(Math.abs(top), Math.abs(top + height)) - DIAMOND_LINE_SLACK
    top += height
    const available = box.width * (1 - Math.max(farEdge, 0) / (box.height / 2))
    return textWidth([line]) > available
  })
}

const portNode = (reference: string) => reference.split(".")[0]

function checkNodes({ diagram, nodes, zoneLabels }: FlowLayout) {
  const placed = [...nodes.values()]
  const problems: string[] = []
  placed.forEach((current, index) => {
    const { node, box, label, detail, textLimit } = current
    if (!insideCanvas(box, diagram)) problems.push(`node "${node.id}" is outside the canvas`)
    const contentHeight = textHeight(label) + textHeight(detail)
    const heightLimit = node.kind === "decision" ? box.height * 0.6 : box.height - 8
    if (!roundKinds.has(node.kind) && textWidth([...label, ...detail]) > textLimit)
      problems.push(`text of node "${node.id}" is too wide`)
    if (node.kind === "decision" && crossesDiamond(current)) {
      problems.push(`text of decision "${node.id}" crosses its border`)
    }
    if (contentHeight > heightLimit) problems.push(`text of node "${node.id}" is too high (${contentHeight} px)`)
    if (!roundKinds.has(node.kind) && label.length === 0) problems.push(`node "${node.id}" has no label`)
    if ([box.x, box.y, box.width, box.height].some((value) => value % 4 !== 0)) {
      problems.push(`node "${node.id}" is not on the 4 px grid`)
    }
    for (const other of placed.slice(index + 1)) {
      if (boxesOverlap(box, other.box, 8)) {
        problems.push(`nodes "${node.id}" and "${other.node.id}" overlap or are too close`)
      }
    }
    for (const zoneLabel of zoneLabels) {
      if (boxesOverlap(box, zoneLabel.box)) problems.push(`node "${node.id}" covers the label of a zone`)
    }
    for (const zone of diagram.zones) {
      const overlaps = boxesOverlap(box, zone)
      const contained =
        box.x >= zone.x + 8 &&
        box.y >= zone.y + 8 &&
        box.x + box.width <= zone.x + zone.width - 8 &&
        box.y + box.height <= zone.y + zone.height - 8
      if (overlaps && !contained) problems.push(`node "${node.id}" touches the border of a zone`)
    }
  })
  if (diagram.nodes.filter((node) => node.kind === "focal").length > MAX_FOCAL_NODES) {
    problems.push(`more than ${MAX_FOCAL_NODES} focal nodes`)
  }
  return problems
}

function sharedLength(a: Segment, b: Segment) {
  if (isHorizontal(a) !== isHorizontal(b)) return 0
  const [first, second] = [segmentBox(a), segmentBox(b)]
  const horizontal = isHorizontal(a)
  const distance = horizontal ? Math.abs(first.y - second.y) : Math.abs(first.x - second.x)
  if (distance >= PORT_GAP - 2) return 0
  const [start, size] = horizontal ? (["x", "width"] as const) : (["y", "height"] as const)
  return Math.min(first[start] + first[size], second[start] + second[size]) - Math.max(first[start], second[start])
}

function checkEdges({ diagram, nodes, edges, zoneLabels }: FlowLayout) {
  const problems: string[] = []
  edges.forEach((placed, index) => {
    const name = `${placed.edge.from} to ${placed.edge.to}`
    const endpoints = [portNode(placed.edge.from), portNode(placed.edge.to)]
    for (const segment of placed.segments) {
      const box = segmentBox(segment)
      if (!insideCanvas(box, diagram)) problems.push(`edge ${name} leaves the canvas`)
      if (zoneLabels.some((label) => boxesOverlap(box, label.box, 2))) {
        problems.push(`edge ${name} runs through the label of a zone`)
      }
      for (const { node, box: nodeBox } of nodes.values()) {
        const isEndpoint = endpoints.includes(node.id)
        if (isEndpoint) {
          const inner = { x: nodeBox.x + 2, y: nodeBox.y + 2, width: nodeBox.width - 4, height: nodeBox.height - 4 }
          if (boxesOverlap(box, inner)) problems.push(`edge ${name} runs through its own node "${node.id}"`)
        } else if (boxesOverlap(box, nodeBox, EDGE_MARGIN)) {
          problems.push(`edge ${name} runs through or touches node "${node.id}"`)
        }
      }
    }
    const last = placed.segments[placed.segments.length - 1]
    if (segmentLength(last) < 16) problems.push(`the last part of edge ${name} is too short for an arrow`)

    for (const other of edges.slice(index + 1)) {
      const shared = placed.segments.some((a) => other.segments.some((b) => sharedLength(a, b) > 4))
      if (shared) problems.push(`edges ${name} and ${other.edge.from} to ${other.edge.to} run on top of each other`)
      for (const a of placed.segments) {
        for (const b of other.segments) {
          const crossing = crossingOf(a, b)
          if (!crossing) continue
          const ends = [a.start, a.end, b.start, b.end]
          const close = ends.some(
            (end) => Math.abs(end.x - crossing.x) + Math.abs(end.y - crossing.y) < CROSSING_MARGIN,
          )
          if (close) problems.push(`edges ${name} and ${other.edge.from} to ${other.edge.to} cross at a corner`)
        }
      }
    }
  })
  return problems
}

function checkLabels({ diagram, nodes, edges, zoneLabels }: FlowLayout) {
  const problems: string[] = []
  const labelled = edges.flatMap((edge) => (edge.label ? [{ ...edge, label: edge.label }] : []))
  labelled.forEach(({ edge, label, segments }, index) => {
    const name = `label of edge ${edge.from} to ${edge.to}`
    if (!insideCanvas(label.box, diagram)) problems.push(`${name} is outside the canvas`)
    for (const { node, box } of nodes.values()) {
      if (boxesOverlap(label.box, box, 2)) problems.push(`${name} covers node "${node.id}"`)
    }
    for (const zoneLabel of zoneLabels) {
      if (boxesOverlap(label.box, zoneLabel.box)) problems.push(`${name} covers the label of a zone`)
    }
    for (const zone of diagram.zones) {
      if (boxesOverlap(label.box, zone) && !contains(zone, label.box))
        problems.push(`${name} covers the border of a zone`)
    }
    for (const other of labelled.slice(index + 1)) {
      if (boxesOverlap(label.box, other.label.box)) {
        problems.push(`${name} covers the label of edge ${other.edge.from} to ${other.edge.to}`)
      }
    }
    for (const other of edges) {
      const sameEdge = other.edge === edge
      const parts = sameEdge ? segments : other.segments
      if (parts.some((segment) => boxesOverlap(label.box, segmentBox(segment)))) {
        problems.push(sameEdge ? `${name} covers its own line` : `${name} covers another line`)
      }
    }
  })
  return problems
}

export function checkFlow(diagram: FlowDiagram, locale: DiagramLocale) {
  const layout = layoutFlow(diagram, locale)
  return [...checkNodes(layout), ...checkEdges(layout), ...checkLabels(layout)]
}
