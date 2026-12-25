import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"

import { frontmatterSchema, lessonMetaSchema, quizSchema } from "../../src/lib/content-schema.ts"
import { locales } from "../../src/lib/i18n.ts"
import { scanLines } from "../../src/lib/toc.ts"
import { readJson } from "./json-files.mjs"
import { collectLessonNodes } from "./lesson-nodes.mjs"
import { findParityProblems } from "./lesson-parity.mjs"
import { readLessonSource } from "./lesson-source.mjs"
import { findLinkProblem } from "./links.mjs"
import { findForbiddenCharacters, findSemicolons, findStyleProblems } from "./text-style.mjs"

const CALLOUT_TYPES = new Set(["note", "tip", "warning", "exam"])
const IMAGE_ROOT = "/images/"
const MAX_DESCRIPTION_LENGTH = 180

function checkFrontmatter(file, data, schema, report) {
  for (const issue of schema.safeParse(data).error?.issues ?? []) {
    report.error(file, `frontmatter ${issue.path.join(".")}: ${issue.message}`)
  }
  for (const [key, value] of Object.entries(data)) {
    if (typeof value !== "string") continue
    for (const problem of findStyleProblems(value)) report.error(file, `frontmatter ${key}: ${problem}`)
  }
  if (typeof data.description === "string" && data.description.length > MAX_DESCRIPTION_LENGTH) {
    report.warn(file, `description is longer than ${MAX_DESCRIPTION_LENGTH} characters`)
  }
}

function checkText(file, body, report) {
  const lines = scanLines(body)
  const prose = lines.map(({ kind, content }) => (kind === "text" ? content : "")).join("\n")
  for (const problem of [...findForbiddenCharacters(body), ...findSemicolons(prose)]) report.error(file, problem)
  if (lines.filter(({ kind }) => kind === "fence").length % 2 === 1) report.error(file, "a code block is not closed")
}

function checkHeadings(file, body, found, { needsHeading, report }) {
  const expected = scanLines(body).flatMap(({ heading }, index) => (heading ? [{ ...heading, line: index + 1 }] : []))
  for (const { level, text, line } of expected) {
    if (level === 1) {
      report.error(file, `line ${line}: do not use a level 1 heading ("# ${text}"). The title is in the frontmatter`)
    }
  }
  if (needsHeading && !expected.some(({ level }) => level === 2))
    report.error(file, "the lesson needs at least one level 2 heading")

  const ids = expected.map(({ id }) => id)
  const repeated = expected.find(({ id }, index) => ids.indexOf(id) !== index)
  if (repeated) report.error(file, `line ${repeated.line}: another heading has the same id "${repeated.id}"`)

  const length = Math.max(expected.length, found.headings.length)
  const index = Array.from({ length }).findIndex((_, position) => ids[position] !== found.headings[position]?.id)
  if (index >= 0) {
    const [inList, onPage] = [ids[index], found.headings[index]?.id].map((id) => (id ? `"${id}"` : "no heading"))
    report.error(
      file,
      `the table of contents has ${inList} where the page has ${onPage}. Write the heading on one line`,
    )
  }
}

function checkImage(file, { line, src }, publicDir, report) {
  if (!src.startsWith(IMAGE_ROOT)) report.error(file, `line ${line}: image must start with ${IMAGE_ROOT}: ${src}`)
  else if (!existsSync(path.join(publicDir, src))) {
    report.error(file, `line ${line}: image does not exist: public${src}`)
  }
}

function checkComponents(file, found, publicDir, report) {
  for (const { name, line, attributes } of found.components) {
    if (name === "Callout" && attributes.type && !CALLOUT_TYPES.has(attributes.type)) {
      report.error(file, `line ${line}: Callout type "${attributes.type}" is not valid`)
    }
    if (name !== "Figure") continue
    if (attributes.src) checkImage(file, { line, src: attributes.src }, publicDir, report)
    if (attributes.sourceUrl && !attributes.sourceUrl.startsWith("https://")) {
      report.error(file, `line ${line}: Figure sourceUrl must start with https://: ${attributes.sourceUrl}`)
    }
  }
}

function checkLinks(file, found, locale, catalog, report) {
  const headingIds = new Set(found.headings.map(({ id }) => id))
  for (const { line, url } of found.links) {
    const problem = findLinkProblem(url, { locale, headingIds, catalog })
    if (!problem) continue
    const add = problem.kind === "missing" ? report.missing : report.error
    add(file, `line ${line}: ${problem.message}`)
  }
}

function readSource(file, report) {
  if (!existsSync(file)) {
    report.error(file, "file is missing")
    return null
  }
  try {
    return readLessonSource(file)
  } catch (cause) {
    report.error(file, `cannot read the frontmatter: ${cause.reason ?? cause.message}`)
    return null
  }
}

async function checkMdx(file, locale, { catalog, publicDir, report, schema, needsHeading }) {
  const source = readSource(file, report)
  if (!source) return null
  checkFrontmatter(file, source.data, schema, report)
  checkText(file, source.body, report)

  let found
  try {
    found = await collectLessonNodes(source.body)
  } catch (cause) {
    const place = cause.line ? `line ${cause.line}: ` : ""
    report.error(file, `${place}MDX does not compile: ${cause.reason ?? cause.message}`)
    return null
  }

  for (const problem of found.problems) report.error(file, problem)
  for (const { line, lang } of found.codeBlocks) {
    if (!lang) report.warn(file, `line ${line}: the code block has no language`)
  }
  for (const image of found.images) checkImage(file, image, publicDir, report)
  checkHeadings(file, source.body, found, { needsHeading, report })
  checkComponents(file, found, publicDir, report)
  checkLinks(file, found, locale, catalog, report)
  return found
}

function checkMeta(file, { catalog, report }) {
  for (const exam of readJson(file, lessonMetaSchema, report)?.exams ?? []) {
    if (!catalog.examIds.has(exam)) report.error(file, `unknown exam "${exam}"`)
  }
}

function checkDiagramText(lessonDir, report) {
  const dir = path.join(lessonDir, "diagrams")
  if (!existsSync(dir)) return
  for (const name of readdirSync(dir)) {
    const file = path.join(dir, name)
    for (const problem of findForbiddenCharacters(readFileSync(file, "utf8"))) report.error(file, problem)
  }
}

export async function checkLesson({ dir }, context) {
  checkMeta(path.join(dir, "meta.json"), context)
  readJson(path.join(dir, "quiz.json"), quizSchema, context.report)
  checkDiagramText(dir, context.report)
  await checkTranslations(dir, { ...context, schema: frontmatterSchema, needsHeading: true })
}

export async function checkTranslations(dir, context) {
  const [first, ...others] = await Promise.all(
    locales.map(async (locale) => ({
      file: `${locale}.mdx`,
      found: await checkMdx(path.join(dir, `${locale}.mdx`), locale, context),
    })),
  )
  for (const other of others) {
    if (!first.found || !other.found) continue
    for (const problem of findParityProblems(first, other)) context.report.error(dir, problem)
  }
  return first.found
}
