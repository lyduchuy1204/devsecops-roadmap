import { existsSync, readFileSync } from "node:fs"

import { findJsonStyleProblems } from "./text-style.mjs"

function describePath([first, ...rest]) {
  if (first === undefined) return ""
  const start = typeof first === "number" ? `question ${first + 1}` : String(first)
  const end = rest.map((part) => (typeof part === "number" ? `[${part}]` : `.${String(part)}`)).join("")
  return `${start}${end}: `
}

function parseJson(file, report) {
  if (!existsSync(file)) {
    report.error(file, "file is missing")
    return undefined
  }
  try {
    return JSON.parse(readFileSync(file, "utf8"))
  } catch (cause) {
    report.error(file, `cannot read JSON: ${cause.message}`)
    return undefined
  }
}

export function readJson(file, schema, report) {
  const value = parseJson(file, report)
  if (value === undefined) return null

  for (const problem of findJsonStyleProblems(value)) report.error(file, problem)
  const result = schema.safeParse(value)
  if (result.success) return result.data
  for (const issue of result.error.issues) report.error(file, `${describePath(issue.path)}${issue.message}`)
  return null
}
