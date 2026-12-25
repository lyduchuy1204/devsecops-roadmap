import { readFileSync } from "node:fs"

import { parseLessonFile } from "../../src/lib/lesson-file.ts"
import { scanLines } from "../../src/lib/toc.ts"

const countLines = (text) => text.split("\n").length

export function readLessonSource(file) {
  const text = readFileSync(file, "utf8")
  const { data, content } = parseLessonFile(text)
  const body = "\n".repeat(countLines(text) - countLines(content)) + content
  return { data, body }
}

export function hasHeading(file, id) {
  return scanLines(readLessonSource(file).body).some(({ heading }) => heading?.id === id)
}
