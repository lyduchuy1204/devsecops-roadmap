import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"

import { displayName, findDiagramFiles, LOCALES, readDiagramFile } from "./lib/diagram-files.mjs"

const DIAGRAM_TAG = /<Diagram\s+name="([^"]+)"\s*\/>/g
const target = process.argv[2] ?? "content"
const problems = []

function usedDiagrams(lessonDir, locale) {
  const file = path.join(lessonDir, `${locale}.mdx`)
  if (!existsSync(file)) return []
  return [...readFileSync(file, "utf8").matchAll(DIAGRAM_TAG)].map((match) => match[1])
}

function checkUsage(lessonDir, names) {
  const [first, ...others] = LOCALES.map((locale) => usedDiagrams(lessonDir, locale))
  const lesson = displayName(lessonDir)
  for (const other of others) {
    if (other.join("|") !== first.join("|")) problems.push(`${lesson}: languages do not use the same diagrams`)
  }
  for (const name of first) {
    if (!names.includes(name)) problems.push(`${lesson}: diagrams/${name}.json does not exist`)
  }
  for (const name of names) {
    if (!first.includes(name)) problems.push(`${lesson}: diagrams/${name}.json is not used in the lesson`)
  }
}

const files = findDiagramFiles(target)
for (const file of files) {
  for (const problem of readDiagramFile(file).problems) problems.push(`${displayName(file)}: ${problem}`)
}

const lessonDirs = readdirSync(target, { recursive: true })
  .filter((name) => path.basename(name) === "en.mdx")
  .map((name) => path.join(target, path.dirname(name)))
for (const lessonDir of lessonDirs) {
  const names = files
    .filter((file) => path.dirname(path.dirname(file)) === lessonDir)
    .map((file) => path.basename(file, ".json"))
  checkUsage(lessonDir, names)
}

for (const problem of problems) console.error(`error    ${problem}`)
console.log(`${files.length} diagrams checked, ${problems.length} errors`)
process.exitCode = problems.length > 0 ? 1 : 0
