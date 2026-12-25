export type Point = {
  x: number
  y: number
}

export type Box = Point & {
  width: number
  height: number
}

export type Side = "top" | "right" | "bottom" | "left"

export type Port = Point & {
  side: Side
}

export type Segment = {
  start: Point
  end: Point
}

const CORNER_RADIUS = 8
const HOP_RADIUS = 6
const LOOP_DISTANCE = 28
const ARROW_LENGTH = 8
const ARROW_HALF_WIDTH = 4
const SNAP_DISTANCE = 3

const isHorizontalSide = (side: Side) => side === "left" || side === "right"
export const isHorizontal = ({ start, end }: Segment) => start.y === end.y
export const segmentLength = ({ start, end }: Segment) => Math.abs(end.x - start.x) + Math.abs(end.y - start.y)

export function boxesOverlap(a: Box, b: Box, gap = 0) {
  return (
    a.x < b.x + b.width + gap && b.x < a.x + a.width + gap && a.y < b.y + b.height + gap && b.y < a.y + a.height + gap
  )
}

export function segmentBox({ start, end }: Segment): Box {
  return {
    x: Math.min(start.x, end.x),
    y: Math.min(start.y, end.y),
    width: Math.abs(end.x - start.x),
    height: Math.abs(end.y - start.y),
  }
}

export function portOf(box: Box, side: Side, ratio = 0.5): Port {
  const x = { left: box.x, right: box.x + box.width, top: box.x + box.width * ratio, bottom: box.x + box.width * ratio }
  const y = {
    top: box.y,
    bottom: box.y + box.height,
    left: box.y + box.height * ratio,
    right: box.y + box.height * ratio,
  }
  return { x: x[side], y: y[side], side }
}

function connect(points: Point[], horizontalFirst: boolean) {
  const route = [points[0]]
  let horizontal = horizontalFirst
  for (const point of points.slice(1)) {
    const previous = route[route.length - 1]
    if (previous.x !== point.x && previous.y !== point.y) {
      route.push(horizontal ? { x: point.x, y: previous.y } : { x: previous.x, y: point.y })
      horizontal = !horizontal
    } else {
      horizontal = previous.y === point.y
    }
    route.push(point)
  }
  return route
}

function sameSideRoute(from: Port, to: Port): Point[] {
  const away = from.side === "right" || from.side === "bottom" ? 1 : -1
  if (isHorizontalSide(from.side)) {
    const x = (away > 0 ? Math.max(from.x, to.x) : Math.min(from.x, to.x)) + away * LOOP_DISTANCE
    return [from, { x, y: from.y }, { x, y: to.y }, to]
  }
  const y = (away > 0 ? Math.max(from.y, to.y) : Math.min(from.y, to.y)) + away * LOOP_DISTANCE
  return [from, { x: from.x, y }, { x: to.x, y }, to]
}

function snap(from: Port, to: Port): Port {
  if (isHorizontalSide(from.side) !== isHorizontalSide(to.side)) return to
  if (isHorizontalSide(from.side)) return Math.abs(from.y - to.y) <= SNAP_DISTANCE ? { ...to, y: from.y } : to
  return Math.abs(from.x - to.x) <= SNAP_DISTANCE ? { ...to, x: from.x } : to
}

export function routeBetween(from: Port, target: Port, via: Point[] = []): Point[] {
  const horizontal = isHorizontalSide(from.side)
  const to = via.length > 0 ? target : snap(from, target)
  if (via.length > 0) return connect([from, ...via, to], horizontal)
  if (from.side === to.side) return sameSideRoute(from, to)
  if (from.x === to.x || from.y === to.y) return [from, to]
  if (horizontal !== isHorizontalSide(to.side)) return connect([from, to], horizontal)

  if (horizontal) {
    const x = Math.round((from.x + to.x) / 2)
    return [from, { x, y: from.y }, { x, y: to.y }, to]
  }
  const y = Math.round((from.y + to.y) / 2)
  return [from, { x: from.x, y }, { x: to.x, y }, to]
}

export function segmentsOf(points: Point[]): Segment[] {
  return points
    .slice(1)
    .map((end, index) => ({ start: points[index], end }))
    .filter((segment) => segmentLength(segment) > 0)
}

export function crossingOf(a: Segment, b: Segment): Point | null {
  if (isHorizontal(a) === isHorizontal(b)) return null
  const [across, down] = isHorizontal(a) ? [a, b] : [b, a]
  const x = down.start.x
  const y = across.start.y
  const insideX = x > Math.min(across.start.x, across.end.x) && x < Math.max(across.start.x, across.end.x)
  const insideY = y > Math.min(down.start.y, down.end.y) && y < Math.max(down.start.y, down.end.y)
  return insideX && insideY ? { x, y } : null
}

function moveTowards(from: Point, to: Point, distance: number): Point {
  const length = Math.abs(to.x - from.x) + Math.abs(to.y - from.y)
  if (length === 0) return from
  return { x: from.x + ((to.x - from.x) * distance) / length, y: from.y + ((to.y - from.y) * distance) / length }
}

const format = ({ x, y }: Point) => `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`

export function roundedPath(points: Point[], hops: Point[] = []) {
  const commands = [`M${format(points[0])}`]
  points.slice(1).forEach((point, index) => {
    const previous = points[index]
    const next = points[index + 2]
    const segment = { start: previous, end: point }
    const direction = isHorizontal(segment) ? Math.sign(point.x - previous.x) : Math.sign(point.y - previous.y)
    const radius = next
      ? Math.min(CORNER_RADIUS, segmentLength(segment) / 2, segmentLength({ start: point, end: next }) / 2)
      : 0

    hops
      .filter((hop) => (isHorizontal(segment) ? hop.y === previous.y : hop.x === previous.x))
      .sort((a, b) => (isHorizontal(segment) ? a.x - b.x : a.y - b.y) * direction)
      .forEach((hop) => {
        const before = moveTowards(hop, previous, HOP_RADIUS)
        const after = moveTowards(hop, point, HOP_RADIUS)
        commands.push(`L${format(before)}A${HOP_RADIUS} ${HOP_RADIUS} 0 0 ${direction > 0 ? 1 : 0} ${format(after)}`)
      })

    commands.push(`L${format(moveTowards(point, previous, radius))}`)
    if (next && radius > 0) commands.push(`Q${format(point)} ${format(moveTowards(point, next, radius))}`)
  })
  return commands.join("")
}

export function shortenEnd(points: Point[], distance = ARROW_LENGTH - 2) {
  const last = points[points.length - 1]
  const previous = points[points.length - 2]
  return [...points.slice(0, -1), moveTowards(last, previous, distance)]
}

export function arrowHead(tip: Point, from: Point) {
  const base = moveTowards(tip, from, ARROW_LENGTH)
  const horizontal = tip.y === from.y
  const offset = horizontal ? { x: 0, y: ARROW_HALF_WIDTH } : { x: ARROW_HALF_WIDTH, y: 0 }
  const left = { x: base.x + offset.x, y: base.y + offset.y }
  const right = { x: base.x - offset.x, y: base.y - offset.y }
  return `M${format(tip)}L${format(left)}L${format(right)}Z`
}
