import { existsSync, readdirSync } from "node:fs"
import path from "node:path"

import { examSchema, mockExamSchema, moduleSchema, roadmapSchema, trackSchema } from "../../src/lib/content-schema.ts"
import { readJson } from "./json-files.mjs"

const FOLDER_NAME = /^\d+-([a-z0-9-]+)$/
const TRACK_NAME = /^[a-z0-9-]+$/

function listDirs(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(dir, entry.name))
    .sort()
}

function readNumberedDirs(dir, report) {
  const slugs = new Set()
  return listDirs(dir).flatMap((child) => {
    const slug = FOLDER_NAME.exec(path.basename(child))?.[1]
    if (!slug) {
      report.error(child, 'folder name must look like "01-name" with lower case letters, digits, and hyphens')
      return []
    }
    if (slugs.has(slug)) report.error(child, `another folder has the same name "${slug}", so both have the same URL`)
    slugs.add(slug)
    return [{ dir: child, slug }]
  })
}

function checkId(file, data, expected, report) {
  if (data && data.id !== expected) report.error(file, `id "${data.id}" must be "${expected}", as in the file path`)
}

function loadMocks(examDir, report) {
  return listDirs(examDir).map((dir) => {
    readJson(path.join(dir, "mock.json"), mockExamSchema, report)
    return { id: path.basename(dir), dir, tasks: readNumberedDirs(dir, report).map((task) => task.dir) }
  })
}

function loadExams(trackDir, report) {
  const dir = path.join(trackDir, "exams")
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((name) => name.endsWith(".json"))
    .map((name) => {
      const file = path.join(dir, name)
      const id = path.basename(name, ".json")
      const data = readJson(file, examSchema, report)
      checkId(file, data, id, report)
      return { id, file, data, mocks: loadMocks(path.join(dir, id), report) }
    })
}

function loadModules(trackDir, report) {
  return readNumberedDirs(path.join(trackDir, "modules"), report).map(({ dir, slug }) => {
    readJson(path.join(dir, "module.json"), moduleSchema, report)
    const lessons = readNumberedDirs(dir, report).map((lesson) => ({ dir: lesson.dir, ref: `${slug}/${lesson.slug}` }))
    return { slug, lessons }
  })
}

function loadTrack(dir, report) {
  const id = path.basename(dir)
  const file = path.join(dir, "track.json")
  if (!TRACK_NAME.test(id))
    report.error(dir, "track folder name must have only lower case letters, digits, and hyphens")
  const data = readJson(file, trackSchema, report)
  checkId(file, data, id, report)

  const modules = loadModules(dir, report)
  return {
    id,
    version: data?.version,
    exams: loadExams(dir, report),
    moduleSlugs: new Set(modules.map((item) => item.slug)),
    lessons: new Map(modules.flatMap((item) => item.lessons).map((lesson) => [lesson.ref, lesson])),
  }
}

function checkRoadmap(contentDir, tracks, report) {
  const file = path.join(contentDir, "roadmap.json")
  const roadmap = readJson(file, roadmapSchema, report)
  for (const track of roadmap?.stages.flatMap((stage) => stage.tracks) ?? []) {
    const cover = `public/images/courses/${track.id}.svg`
    if (!existsSync(path.join(contentDir, "..", cover))) {
      report.error(file, `track "${track.id}" needs a cover image: ${cover}`)
    }
    if (track.status === "available" && !tracks.has(track.id)) {
      report.error(file, `track "${track.id}" is available but content/${track.id} does not exist`)
    }
  }
}

export function loadCatalog(contentDir, report) {
  const tracks = new Map(listDirs(contentDir).map((dir) => [path.basename(dir), loadTrack(dir, report)]))
  checkRoadmap(contentDir, tracks, report)
  const exams = [...tracks.values()].flatMap((track) => track.exams)
  return { tracks, exams, examIds: new Set(exams.map((exam) => exam.id)) }
}

function contains(parent, child) {
  const relative = path.relative(parent, child)
  return !relative.startsWith("..") && !path.isAbsolute(relative)
}

export function selectLessons(tracks, { root, filter }) {
  const lessons = tracks.flatMap((track) => [...track.lessons.values()])
  if (!filter) return lessons
  const target = path.resolve(root, filter)
  return lessons.filter(({ dir }) => contains(target, dir) || contains(dir, target))
}

export function selectMocks(tracks, { root, filter }) {
  const target = filter && path.resolve(root, filter)
  return tracks.flatMap((track) =>
    track.exams.flatMap(({ data: exam, mocks }) =>
      mocks
        .filter(({ dir }) => !target || contains(target, dir) || contains(dir, target))
        .map((mock) => ({ ...mock, exam, lessons: track.lessons })),
    ),
  )
}

export function checkExamCoverage({ tracks }, report) {
  for (const { exams, lessons } of tracks.values()) {
    for (const { file, data } of exams) {
      for (const ref of data?.guides ?? []) {
        if (!lessons.has(ref)) report.missing(file, `lesson "${ref}" does not exist`)
      }
      for (const competency of data?.domains.flatMap((domain) => domain.competencies) ?? []) {
        const unknown = competency.lessons.filter((ref) => !lessons.has(ref))
        for (const ref of unknown) report.missing(file, `lesson "${ref}" does not exist`)
        if (unknown.length === competency.lessons.length) {
          report.missing(file, `no lesson covers "${competency.text.en}"`)
        }
      }
    }
  }
}
