import { readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"

import { checkDiagram, diagramSchema } from "../../src/lib/diagram/index.ts"

export const LOCALES = ["en", "vi"]

export const displayName = (file) => path.relative(process.cwd(), file).split(path.sep).join("/")

export function findDiagramFiles(target) {
  if (statSync(target).isFile()) return [target]
  return readdirSync(target, { recursive: true })
    .map((name) => path.join(target, name))
    .filter((file) => file.endsWith(".json") && path.basename(path.dirname(file)) === "diagrams")
    .sort()
}

export function readDiagramFile(file) {
  try {
    const parsed = diagramSchema.safeParse(JSON.parse(readFileSync(file, "utf8")))
    if (!parsed.success) {
      return { problems: parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`) }
    }
    const problems = LOCALES.flatMap((locale) =>
      checkDiagram(parsed.data, locale).map((problem) => `(${locale}) ${problem}`),
    )
    return { diagram: parsed.data, problems }
  } catch (cause) {
    return { problems: [cause.message] }
  }
}
