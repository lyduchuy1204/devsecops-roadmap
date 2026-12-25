import "server-only"

import fs from "node:fs"
import path from "node:path"

import { diagramSchema, type Diagram } from "@/lib/diagram"

export type LessonDiagrams = Record<string, Diagram>

function readDiagram(file: string): Diagram {
  const result = diagramSchema.safeParse(JSON.parse(fs.readFileSync(file, "utf8")))
  if (!result.success) throw new Error(`Invalid diagram ${file}\n${result.error.message}`)
  return result.data
}

export function loadDiagrams(lessonDir: string): LessonDiagrams {
  const dir = path.join(process.cwd(), lessonDir, "diagrams")
  if (!fs.existsSync(dir)) return {}
  return Object.fromEntries(
    fs
      .readdirSync(dir)
      .filter((name) => name.endsWith(".json"))
      .map((name) => [path.basename(name, ".json"), readDiagram(path.join(dir, name))]),
  )
}
