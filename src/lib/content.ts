import "server-only"

import fs from "node:fs"
import path from "node:path"

import {
  examSchema,
  frontmatterSchema,
  lessonMetaSchema,
  mockExamSchema,
  mockTaskSchema,
  moduleSchema,
  quizSchema,
  roadmapSchema,
  taskFrontmatterSchema,
  trackSchema,
  type ExamFile,
  type MockExamFile,
  type MockTaskFile,
  type LessonMeta,
  type QuestionFile,
  type RoadmapFile,
  type TrackFile,
} from "@/lib/content-schema"
import { locales, type Locale, type Localized } from "@/lib/i18n"
import { parseLessonFile } from "@/lib/lesson-file"

const CONTENT_ROOT = "content"
const CONTENT_DIR = path.join(process.cwd(), CONTENT_ROOT)
const useCache = process.env.NODE_ENV === "production"

export type Lesson = LessonMeta & {
  id: string
  trackId: string
  moduleSlug: string
  slug: string
  ref: string
  dir: string
  title: Localized
  description: Localized
  questionCount: number
}

export type Module = {
  slug: string
  number: number
  title: Localized
  description: Localized
  lessons: Lesson[]
}

export type Track = TrackFile & {
  modules: Module[]
  lessons: Lesson[]
  minutes: number
}

export type Question = QuestionFile & {
  id: string
  lessonId: string
  lessonTitle: Localized
  lessonPath: string
  moduleSlug: string
  moduleTitle: Localized
  trackId: string
  exams: string[]
}

export type Exam = ExamFile & { trackId: string }

export type MockTask = MockTaskFile & {
  number: number
  dir: string
  title: Localized
}

export type MockExam = MockExamFile & {
  id: string
  examId: string
  trackId: string
  tasks: MockTask[]
}

type OrderedName = {
  number: number
  slug: string
}

type Neighbors = {
  previous: Lesson | null
  next: Lesson | null
}

const trackCache = new Map<string, Track>()

function readJson(file: string): unknown {
  return JSON.parse(fs.readFileSync(file, "utf8"))
}

function listDirs(dir: string): string[] {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
}

function parseOrderedName(name: string): OrderedName | null {
  const match = /^(\d+)-(.+)$/.exec(name)
  if (!match) return null
  return { number: Number(match[1]), slug: match[2] }
}

function fail(file: string, error: unknown): never {
  const reason = error instanceof Error ? error.message : String(error)
  throw new Error(`Invalid content file ${file}\n${reason}`)
}

function parseFile<T>(file: string, parse: (data: unknown) => T): T {
  try {
    return parse(readJson(file))
  } catch (error) {
    fail(file, error)
  }
}

function readFrontmatter(file: string) {
  try {
    return frontmatterSchema.parse(parseLessonFile(fs.readFileSync(file, "utf8")).data)
  } catch (error) {
    fail(file, error)
  }
}

function loadLesson(trackId: string, moduleSlug: string, moduleDir: string, name: string): Lesson | null {
  const ordered = parseOrderedName(name)
  if (!ordered) return null

  const dir = path.join(moduleDir, name)
  const required = ["meta.json", ...locales.map((locale) => `${locale}.mdx`)]
  const missing = required.filter((file) => !fs.existsSync(path.join(dir, file)))
  if (missing.length > 0) {
    console.warn(`Skipping lesson ${name}: missing ${missing.join(", ")}`)
    return null
  }

  const meta = parseFile(path.join(dir, "meta.json"), (data) => lessonMetaSchema.parse(data))

  const title = {} as Localized
  const description = {} as Localized
  for (const locale of locales) {
    const frontmatter = readFrontmatter(path.join(dir, `${locale}.mdx`))
    title[locale] = frontmatter.title
    description[locale] = frontmatter.description
  }

  const quizFile = path.join(dir, "quiz.json")
  const questionCount = fs.existsSync(quizFile) ? parseFile(quizFile, (data) => quizSchema.parse(data)).length : 0

  return {
    ...meta,
    id: `${trackId}/${moduleSlug}/${ordered.slug}`,
    trackId,
    moduleSlug,
    slug: ordered.slug,
    ref: `${moduleSlug}/${ordered.slug}`,
    dir: path.relative(process.cwd(), dir).split(path.sep).join("/"),
    title,
    description,
    questionCount,
  }
}

function loadTrack(trackId: string): Track | null {
  const trackDir = path.join(CONTENT_DIR, trackId)
  const trackFile = path.join(trackDir, "track.json")
  if (!/^[a-z0-9-]+$/.test(trackId) || !fs.existsSync(trackFile)) return null

  const track = parseFile(trackFile, (data) => trackSchema.parse(data))
  const modulesDir = path.join(trackDir, "modules")

  const modules: Module[] = []
  for (const moduleName of listDirs(modulesDir)) {
    const ordered = parseOrderedName(moduleName)
    if (!ordered) continue

    const moduleDir = path.join(modulesDir, moduleName)
    const moduleFile = parseFile(path.join(moduleDir, "module.json"), (data) => moduleSchema.parse(data))
    const lessons = listDirs(moduleDir)
      .map((name) => loadLesson(trackId, ordered.slug, moduleDir, name))
      .filter((lesson): lesson is Lesson => lesson !== null)

    modules.push({ ...moduleFile, slug: ordered.slug, number: ordered.number, lessons })
  }

  const lessons = modules.flatMap((item) => item.lessons)
  const minutes = lessons.reduce((total, lesson) => total + lesson.minutes, 0)
  return { ...track, modules, lessons, minutes }
}

export function getTrack(trackId: string): Track | null {
  const cached = useCache ? trackCache.get(trackId) : undefined
  if (cached) return cached

  const track = loadTrack(trackId)
  if (track) trackCache.set(trackId, track)
  return track
}

export function getTracks(): Track[] {
  return listDirs(CONTENT_DIR)
    .map((name) => getTrack(name))
    .filter((track): track is Track => track !== null)
}

export function getRoadmap(): RoadmapFile {
  return parseFile(path.join(CONTENT_DIR, "roadmap.json"), (data) => roadmapSchema.parse(data))
}

export function findLesson(track: Track, moduleSlug: string, lessonSlug: string): Lesson | null {
  return track.lessons.find((lesson) => lesson.moduleSlug === moduleSlug && lesson.slug === lessonSlug) ?? null
}

export function getNeighbors(track: Track, lesson: Lesson): Neighbors {
  const index = track.lessons.findIndex((item) => item.id === lesson.id)
  return {
    previous: index > 0 ? track.lessons[index - 1] : null,
    next: index >= 0 && index < track.lessons.length - 1 ? track.lessons[index + 1] : null,
  }
}

export function getLessonSource(lesson: Lesson, locale: Locale): string {
  const file = path.join(process.cwd(), lesson.dir, `${locale}.mdx`)
  return parseLessonFile(fs.readFileSync(file, "utf8")).content
}

export function lessonPath(lesson: Pick<Lesson, "trackId" | "moduleSlug" | "slug">): string {
  return `/learn/${lesson.trackId}/${lesson.moduleSlug}/${lesson.slug}`
}

export function getLessonQuestions(track: Track, lesson: Lesson): Question[] {
  const quizFile = path.join(process.cwd(), lesson.dir, "quiz.json")
  if (!fs.existsSync(quizFile)) return []

  const moduleTitle = track.modules.find((item) => item.slug === lesson.moduleSlug)?.title ?? lesson.title
  return parseFile(quizFile, (data) => quizSchema.parse(data)).map((question, index) => ({
    ...question,
    id: `${lesson.id}#${index + 1}`,
    lessonId: lesson.id,
    lessonTitle: lesson.title,
    lessonPath: lessonPath(lesson),
    moduleSlug: lesson.moduleSlug,
    moduleTitle,
    trackId: track.id,
    exams: lesson.exams,
  }))
}

export function getTrackQuestions(track: Track): Question[] {
  return track.lessons.flatMap((lesson) => getLessonQuestions(track, lesson))
}

export function getExams(): Exam[] {
  return getTracks().flatMap((track) => {
    const examsDir = path.join(CONTENT_DIR, track.id, "exams")
    if (!fs.existsSync(examsDir)) return []
    return fs
      .readdirSync(examsDir)
      .filter((name) => name.endsWith(".json"))
      .sort()
      .map((name) => ({
        ...parseFile(path.join(examsDir, name), (data) => examSchema.parse(data)),
        trackId: track.id,
      }))
  })
}

export function getExam(examId: string): Exam | null {
  return getExams().find((exam) => exam.id === examId) ?? null
}

function loadMockTask(mockDir: string, name: string): MockTask | null {
  const ordered = parseOrderedName(name)
  if (!ordered) return null
  const dir = path.join(mockDir, name)
  const readTitle = (locale: Locale) => {
    const file = path.join(dir, `${locale}.mdx`)
    try {
      return taskFrontmatterSchema.parse(parseLessonFile(fs.readFileSync(file, "utf8")).data).title
    } catch (error) {
      fail(file, error)
    }
  }
  return {
    ...parseFile(path.join(dir, "task.json"), (data) => mockTaskSchema.parse(data)),
    number: ordered.number,
    dir: path.relative(process.cwd(), dir),
    title: { en: readTitle("en"), vi: readTitle("vi") },
  }
}

export function getMockExams(exam: Exam): MockExam[] {
  const examDir = path.join(CONTENT_DIR, exam.trackId, "exams", exam.id)
  return listDirs(examDir).map((id) => {
    const dir = path.join(examDir, id)
    return {
      ...parseFile(path.join(dir, "mock.json"), (data) => mockExamSchema.parse(data)),
      id,
      examId: exam.id,
      trackId: exam.trackId,
      tasks: listDirs(dir)
        .map((name) => loadMockTask(dir, name))
        .filter((task) => task !== null),
    }
  })
}

export function getTaskSource(task: MockTask, locale: Locale): string {
  return parseLessonFile(fs.readFileSync(path.join(process.cwd(), task.dir, `${locale}.mdx`), "utf8")).content
}

export function mockExamPath(mock: Pick<MockExam, "examId" | "id">): string {
  return `/exams/${mock.examId}/${mock.id}`
}
