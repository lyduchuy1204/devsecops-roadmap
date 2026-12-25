import path from "node:path"

export function createReport({ root, strict = false }) {
  const errors = []
  const warnings = []
  const addTo = (list) => (file, message) => {
    list.push(`${path.relative(root, file).split(path.sep).join("/")}: ${message}`)
  }
  const error = addTo(errors)
  const warn = addTo(warnings)
  return { errors, warnings, error, warn, missing: strict ? error : warn }
}

export function printReport({ errors, warnings }, summary) {
  for (const message of warnings) console.warn(`warning  ${message}`)
  for (const message of errors) console.error(`error    ${message}`)
  console.log(`\n${summary}, ${errors.length} errors, ${warnings.length} warnings`)
  process.exitCode = errors.length > 0 ? 1 : 0
}
