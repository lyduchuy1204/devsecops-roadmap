import { z } from "zod"

const localizedSchema = z.object({ en: z.string().min(1), vi: z.string().min(1) })
const textSchema = z.union([z.string().min(1), localizedSchema])
const pointSchema = z.tuple([z.number(), z.number()])

export const nodeKinds = [
  "step",
  "focal",
  "store",
  "external",
  "input",
  "optional",
  "security",
  "decision",
  "start",
  "end",
] as const

const nodeSchema = z.strictObject({
  id: z.string().regex(/^[a-z][a-z0-9-]*$/),
  kind: z.enum(nodeKinds).default("step"),
  x: z.number(),
  y: z.number(),
  width: z.number().positive().default(160),
  height: z.number().positive().default(56),
  label: textSchema.optional(),
  detail: textSchema.optional(),
})

const zoneSchema = z.strictObject({
  kind: z.enum(["zone", "boundary"]).default("zone"),
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  label: textSchema.optional(),
})

const portSchema = z.string().regex(/^[a-z][a-z0-9-]*\.(top|right|bottom|left)(:0?\.\d+)?$/)

const edgeSchema = z.strictObject({
  from: portSchema,
  to: portSchema,
  style: z.enum(["solid", "dashed", "focal"]).default("solid"),
  arrow: z.enum(["end", "both", "none"]).default("end"),
  via: z.array(pointSchema).default([]),
  label: textSchema.optional(),
  labelAt: pointSchema.optional(),
  labelSide: z.enum(["above", "below", "left", "right"]).optional(),
  labelWidth: z.number().positive().default(150),
})

const headerShape = { title: localizedSchema, description: localizedSchema }

const flowSchema = z.strictObject({
  ...headerShape,
  type: z.literal("flow"),
  width: z.number().max(960),
  height: z.number(),
  zones: z.array(zoneSchema).default([]),
  nodes: z.array(nodeSchema).min(2),
  edges: z.array(edgeSchema).default([]),
})

const actorSchema = z.strictObject({
  id: z.string(),
  kind: z.enum(["step", "focal", "store", "external", "input", "optional"]).default("step"),
  label: textSchema,
  detail: textSchema.optional(),
})

const messageSchema = z.strictObject({
  from: z.string(),
  to: z.string(),
  label: textSchema,
  style: z.enum(["call", "return", "async", "focal"]).default("call"),
})

const noteSchema = z.strictObject({
  over: z.array(z.string()).min(1).max(2),
  note: textSchema,
})

const entrySchema = z.union([messageSchema, noteSchema])

const frameSchema = z.strictObject({
  frame: z.enum(["loop", "opt", "alt"]),
  label: textSchema,
  steps: z.array(entrySchema).min(1),
  otherwise: z.strictObject({ label: textSchema, steps: z.array(entrySchema).min(1) }).optional(),
})

const sequenceSchema = z.strictObject({
  ...headerShape,
  type: z.literal("sequence"),
  width: z.number().max(960).default(800),
  actors: z.array(actorSchema).min(2).max(6),
  steps: z.array(z.union([entrySchema, frameSchema])).min(1),
})

export const diagramSchema = z.discriminatedUnion("type", [flowSchema, sequenceSchema])

export type Diagram = z.infer<typeof diagramSchema>
export type FlowDiagram = z.infer<typeof flowSchema>
export type SequenceDiagram = z.infer<typeof sequenceSchema>
export type DiagramNode = z.infer<typeof nodeSchema>
export type DiagramEdge = z.infer<typeof edgeSchema>
export type DiagramText = z.infer<typeof textSchema>
export type SequenceEntry = z.infer<typeof entrySchema>
export type SequenceFrame = z.infer<typeof frameSchema>
