const DASH = /[\u2013\u2014]/
const EMOJI = /[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B50\u2B55\uFE0F]/u
const PREVIEW_LENGTH = 60

const splitLines = (text) => text.split(/\r?\n/)
const withoutCode = (line) => line.replace(/(`+).*?\1/g, "").replace(/&#?\w+;/g, "")

export function findForbiddenCharacters(text) {
  return splitLines(text).flatMap((line, index) => {
    const problems = []
    if (DASH.test(line)) {
      problems.push(`line ${index + 1} has an en dash or em dash. Use a comma, a colon, a period, or "to"`)
    }
    if (EMOJI.test(line)) problems.push(`line ${index + 1} has an emoji or a decorative symbol. Use words`)
    return problems
  })
}

export function findSemicolons(prose) {
  return splitLines(prose).flatMap((line, index) => {
    const text = withoutCode(line)
    if (!text.includes(";")) return []
    const preview = text.trim().slice(0, PREVIEW_LENGTH)
    return [`line ${index + 1} has a semicolon in prose ("${preview}"). Write two sentences or use a comma`]
  })
}

export function findStyleProblems(text) {
  return [...findForbiddenCharacters(text), ...findSemicolons(text)]
}

export function findJsonStyleProblems(value, trail = "") {
  if (typeof value === "string") {
    if (/(^|\.)url$/.test(trail)) return []
    return findStyleProblems(value).map((problem) => `${trail}: ${problem}`)
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => findJsonStyleProblems(item, `${trail}[${index}]`))
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, item]) => findJsonStyleProblems(item, trail ? `${trail}.${key}` : key))
  }
  return []
}
