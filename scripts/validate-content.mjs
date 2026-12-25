import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"

import { compile } from "@mdx-js/mdx"
import matter from "gray-matter"
import remarkGfm from "remark-gfm"

const LOCALES = ["en", "vi"]
const ALLOWED_COMPONENTS = new Set(["Callout", "Diagram", "Figure", "Steps", "Tabs", "Tab", "Lab", "Solution"])
const CALLOUT_TYPES = new Set(["note", "tip", "warning", "exam"])
const MIN_QUESTIONS = 3
const MAX_DESCRIPTION_LENGTH = 180

const args = process.argv.slice(2)
const strict = args.includes("--strict")
const filter = args.find((arg) => !arg.startsWith("--"))
const filterPath = filter ? path.resolve(filter) : null

const errors = []
const warnings = []
const error = (file, message) => errors.push(`${file}: ${message}`)
const warn = (file, message) => warnings.push(`${file}: ${message}`)
const reportLink = strict ? error : warn

const rel = (file) => path.relative(process.cwd(), file).split(path.sep).join("/")
const listDirs = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort()
    : []

const DASH_PATTERN = /[\u2013\u2014]/
const EMOJI_PATTERN = /[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B50\u2B55\uFE0F]/u

function stripInlineCode(text) {
  return text.replace(/(`+)[^\n]*?\1/g, "").replace(/&#?\w+;/g, "")
}

function checkTextStyle(name, text, { prose = text, label = "" } = {}) {
  const prefix = label ? `${label}: ` : ""
  text.split(/\r?\n/).forEach((line, index) => {
    if (DASH_PATTERN.test(line))
      error(name, `${prefix}line ${index + 1} has an en dash or em dash. Use a comma, a colon, a period, or "to"`)
    if (EMOJI_PATTERN.test(line))
      error(name, `${prefix}line ${index + 1} has an emoji or a decorative symbol. Use words`)
  })
  stripInlineCode(prose)
    .split(/\r?\n/)
    .forEach((line, index) => {
      if (line.includes(";"))
        error(
          name,
          `${prefix}prose has a semicolon ("${line.trim().slice(0, 60)}"). Write two sentences or use a comma (prose line ${index + 1})`,
        )
    })
}

function checkJsonStyle(name, value, trail = "") {
  if (typeof value === "string") {
    if (!/(^|\.)url$/.test(trail)) checkTextStyle(name, value, { label: trail })
    return
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => checkJsonStyle(name, item, `${trail}[${index}]`))
    return
  }
  if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) checkJsonStyle(name, item, trail ? `${trail}.${key}` : key)
  }
}

function readJson(file) {
  try {
    const value = JSON.parse(readFileSync(file, "utf8"))
    checkJsonStyle(rel(file), value)
    return value
  } catch (cause) {
    error(rel(file), `cannot read JSON: ${cause.message}`)
    return null
  }
}

function isLocalized(value) {
  return Boolean(value) && LOCALES.every((locale) => typeof value[locale] === "string" && value[locale].trim() !== "")
}

function analyze(body) {
  const codeBlocks = []
  const mermaid = []
  const headings = []
  const prose = []
  let fence = null
  let current = null

  for (const line of body.split(/\r?\n/)) {
    const trimmed = line.trim()
    const open = /^(```+|~~~+)\s*([\w-]*)/.exec(trimmed)
    if (fence === null && open) {
      fence = open[1]
      current = { lang: open[2], lines: [] }
      continue
    }
    if (fence !== null) {
      if (trimmed === fence) {
        const target = current.lang === "mermaid" ? mermaid : codeBlocks
        target.push(current)
        fence = null
        current = null
      } else {
        current.lines.push(line)
      }
      continue
    }
    const heading = /^(#{1,6})\s+(.+)$/.exec(line)
    if (heading) headings.push({ level: heading[1].length, text: heading[2] })
    prose.push(line)
  }

  const text = prose.join("\n")
  return {
    codeBlocks,
    mermaid,
    headings,
    unclosedFence: fence !== null,
    prose: text,
    components: [...text.matchAll(/<([A-Z][A-Za-z]*)/g)].map((match) => match[1]),
    figures: [...text.matchAll(/<Figure[^>]*?\ssrc="([^"]+)"/g)].map((match) => match[1]),
    calloutTypes: [...text.matchAll(/<Callout[^>]*?\stype="([^"]+)"/g)].map((match) => match[1]),
    links: [...text.matchAll(/\]\((\/[^)\s#]*)(?:#[^)]*)?\)/g)].map((match) => match[1]),
  }
}

async function checkMdx(file, lessonRefs, trackId) {
  const name = rel(file)
  if (!existsSync(file)) {
    error(name, "file is missing")
    return null
  }

  const parsed = matter(readFileSync(file, "utf8"))
  for (const key of ["title", "description"]) {
    if (typeof parsed.data[key] !== "string" || parsed.data[key].trim() === "") {
      error(name, `frontmatter "${key}" is missing`)
    }
  }
  if (typeof parsed.data.description === "string" && parsed.data.description.length > MAX_DESCRIPTION_LENGTH) {
    warn(name, `description is longer than ${MAX_DESCRIPTION_LENGTH} characters`)
  }

  const info = analyze(parsed.content)
  if (info.unclosedFence) error(name, "a code block is not closed")
  checkTextStyle(name, parsed.content, { prose: info.prose })
  for (const key of ["title", "description"]) {
    if (typeof parsed.data[key] === "string") checkTextStyle(name, parsed.data[key], { label: `frontmatter "${key}"` })
  }

  for (const heading of info.headings) {
    if (heading.level === 1)
      error(name, `do not use a level 1 heading ("# ${heading.text}"). The title comes from the frontmatter`)
  }
  if (!info.headings.some((heading) => heading.level === 2))
    error(name, "the lesson needs at least one level 2 heading")

  for (const component of info.components) {
    if (!ALLOWED_COMPONENTS.has(component)) error(name, `component <${component}> is not available`)
  }
  for (const type of info.calloutTypes) {
    if (!CALLOUT_TYPES.has(type)) error(name, `Callout type "${type}" is not valid`)
  }
  for (const src of info.figures) {
    if (!src.startsWith("/images/")) error(name, `Figure src must start with /images/: ${src}`)
    else if (!existsSync(path.join("public", src))) error(name, `Figure image does not exist: public${src}`)
  }
  for (const block of info.codeBlocks) {
    if (!block.lang) warn(name, `a code block has no language: "${(block.lines[0] ?? "").slice(0, 40)}"`)
  }

  for (const link of info.links) {
    const match = /^\/learn\/([^/]+)\/([^/]+)\/([^/]+)\/?$/.exec(link)
    if (!match) {
      if (!/^\/(learn\/[^/]+|roadmap|exams(\/[^/]+)?|practice|contribute)\/?$/.test(link)) {
        error(name, `link does not match a page of the site: ${link}`)
      }
      continue
    }
    if (match[1] === trackId && !lessonRefs.has(`${match[2]}/${match[3]}`)) {
      reportLink(name, `link points to a lesson that does not exist: ${link}`)
    }
  }

  try {
    await compile(parsed.content, { remarkPlugins: [remarkGfm] })
  } catch (cause) {
    const place = cause.line ? ` (line ${cause.line + (parsed.matter?.split("\n").length ?? 0) + 1})` : ""
    error(name, `MDX does not compile${place}: ${cause.reason ?? cause.message}`)
  }

  return info
}

function compareLocales(dir, en, vi) {
  const name = rel(dir)
  const shape = (info) => info.headings.map((heading) => heading.level).join(",")
  if (shape(en) !== shape(vi)) error(name, "en.mdx and vi.mdx do not have the same heading structure")
  if (en.mermaid.length !== vi.mermaid.length)
    error(name, "en.mdx and vi.mdx do not have the same number of Mermaid diagrams")
  if (en.figures.join("|") !== vi.figures.join("|")) error(name, "en.mdx and vi.mdx do not use the same Figure images")
  if (en.components.join("|") !== vi.components.join("|"))
    error(name, "en.mdx and vi.mdx do not use the same components in the same order")

  if (en.codeBlocks.length !== vi.codeBlocks.length) {
    error(name, `en.mdx has ${en.codeBlocks.length} code blocks, vi.mdx has ${vi.codeBlocks.length}`)
    return
  }
  const withoutComments = (block) =>
    block.lines
      .map((line) => line.replace(/\s+#\s.*$/, "").trimEnd())
      .filter((line) => !/^\s*(#|\/\/)/.test(line))
      .join("\n")
  en.codeBlocks.forEach((block, index) => {
    if (withoutComments(block) !== withoutComments(vi.codeBlocks[index])) {
      error(name, `code block ${index + 1} is different in en.mdx and vi.mdx (only comments may differ)`)
    }
  })
}

function checkMeta(file, examIds) {
  const meta = readJson(file)
  if (!meta) return
  const name = rel(file)
  if (!Number.isInteger(meta.minutes) || meta.minutes <= 0) error(name, '"minutes" must be a positive integer')
  if (!Array.isArray(meta.exams)) error(name, '"exams" must be an array')
  else for (const exam of meta.exams) if (!examIds.has(exam)) error(name, `unknown exam "${exam}"`)
  if (!Array.isArray(meta.references) || meta.references.length === 0) {
    error(name, '"references" needs at least one official documentation link')
    return
  }
  for (const reference of meta.references) {
    if (!reference.title || !/^https:\/\//.test(reference.url ?? "")) {
      error(name, `reference needs a title and an https URL: ${JSON.stringify(reference)}`)
    }
  }
}

function checkQuiz(file) {
  const name = rel(file)
  if (!existsSync(file)) {
    error(name, "file is missing")
    return
  }
  const quiz = readJson(file)
  if (!quiz) return
  if (!Array.isArray(quiz) || quiz.length < MIN_QUESTIONS) {
    error(name, `the quiz needs at least ${MIN_QUESTIONS} questions`)
    return
  }
  quiz.forEach((question, index) => {
    const label = `question ${index + 1}`
    if (!isLocalized(question.question)) error(name, `${label}: "question" needs en and vi text`)
    if (!isLocalized(question.explanation)) error(name, `${label}: "explanation" needs en and vi text`)
    if (!Array.isArray(question.options) || question.options.length < 2 || question.options.length > 6) {
      error(name, `${label}: "options" needs 2 to 6 items`)
      return
    }
    question.options.forEach((option, optionIndex) => {
      if (!isLocalized(option)) error(name, `${label}: option ${optionIndex + 1} needs en and vi text`)
    })
    const answer = question.answer
    if (!Array.isArray(answer) || answer.length === 0) {
      error(name, `${label}: "answer" must be an array of option indexes`)
    } else if (
      new Set(answer).size !== answer.length ||
      answer.some((value) => !Number.isInteger(value) || value < 0 || value >= question.options.length)
    ) {
      error(name, `${label}: "answer" has an index that is out of range or repeated`)
    } else if (answer.length === question.options.length) {
      error(name, `${label}: all options are marked as correct`)
    }
  })
}

async function checkTrack(trackDir) {
  const trackId = path.basename(trackDir)
  const track = readJson(path.join(trackDir, "track.json"))
  if (track && (!isLocalized(track.title) || !isLocalized(track.description))) {
    error(rel(path.join(trackDir, "track.json")), "title and description need en and vi text")
  }

  const examsDir = path.join(trackDir, "exams")
  const examFiles = existsSync(examsDir) ? readdirSync(examsDir).filter((name) => name.endsWith(".json")) : []
  const exams = examFiles.map((name) => ({
    file: path.join(examsDir, name),
    data: readJson(path.join(examsDir, name)),
  }))
  const examIds = new Set(exams.map((exam) => exam.data?.id).filter(Boolean))

  const modulesDir = path.join(trackDir, "modules")
  const lessons = []
  for (const moduleName of listDirs(modulesDir)) {
    const moduleMatch = /^(\d+)-(.+)$/.exec(moduleName)
    const moduleDir = path.join(modulesDir, moduleName)
    if (!moduleMatch) {
      error(rel(moduleDir), 'module folder name must look like "01-name"')
      continue
    }
    const moduleFile = readJson(path.join(moduleDir, "module.json"))
    if (moduleFile && (!isLocalized(moduleFile.title) || !isLocalized(moduleFile.description))) {
      error(rel(path.join(moduleDir, "module.json")), "title and description need en and vi text")
    }
    for (const lessonName of listDirs(moduleDir)) {
      const lessonMatch = /^(\d+)-([a-z0-9-]+)$/.exec(lessonName)
      const dir = path.join(moduleDir, lessonName)
      if (!lessonMatch) {
        error(rel(dir), 'lesson folder name must look like "01-name" with lower case letters, digits, and hyphens')
        continue
      }
      lessons.push({ dir, ref: `${moduleMatch[2]}/${lessonMatch[2]}` })
    }
  }

  const lessonRefs = new Set(lessons.map((lesson) => lesson.ref))
  let checked = 0
  for (const lesson of lessons) {
    if (filterPath && !path.resolve(lesson.dir).startsWith(filterPath)) continue
    checked += 1
    checkMeta(path.join(lesson.dir, "meta.json"), examIds)
    checkQuiz(path.join(lesson.dir, "quiz.json"))
    const [en, vi] = await Promise.all(
      LOCALES.map((locale) => checkMdx(path.join(lesson.dir, `${locale}.mdx`), lessonRefs, trackId)),
    )
    if (en && vi) compareLocales(lesson.dir, en, vi)
  }

  if (!filterPath) {
    for (const exam of exams) {
      const weights = (exam.data?.domains ?? []).reduce((total, domain) => total + domain.weight, 0)
      if (weights !== 100) error(rel(exam.file), `domain weights add up to ${weights}, not 100`)
      for (const domain of exam.data?.domains ?? []) {
        for (const competency of domain.competencies) {
          const known = competency.lessons.filter((ref) => lessonRefs.has(ref))
          const report = strict ? error : warn
          for (const ref of competency.lessons) {
            if (!lessonRefs.has(ref)) report(rel(exam.file), `lesson "${ref}" does not exist`)
          }
          if (known.length === 0) report(rel(exam.file), `no lesson covers "${competency.text.en}"`)
        }
      }
    }
  }
  return checked
}

const contentDir = path.resolve("content")
let total = 0
for (const trackName of listDirs(contentDir)) {
  const trackDir = path.join(contentDir, trackName)
  if (existsSync(path.join(trackDir, "track.json"))) total += await checkTrack(trackDir)
}

for (const message of warnings) console.warn(`warning  ${message}`)
for (const message of errors) console.error(`error    ${message}`)
console.log(`\n${total} lessons checked, ${errors.length} errors, ${warnings.length} warnings`)
process.exitCode = errors.length > 0 ? 1 : 0
