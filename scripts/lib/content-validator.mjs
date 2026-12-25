import path from "node:path"

import { checkExamCoverage, loadCatalog, selectLessons, selectMocks } from "./catalog.mjs"
import { checkLesson } from "./lesson-check.mjs"
import { checkMockExam } from "./mock-exam-check.mjs"
import { createReport } from "./report.mjs"

export async function validateContent({ root, strict = false, filter }) {
  const report = createReport({ root, strict })
  const contentDir = path.join(root, "content")
  const catalog = loadCatalog(contentDir, report)
  const lessons = selectLessons([...catalog.tracks.values()], { root, filter })
  const mocks = selectMocks([...catalog.tracks.values()], { root, filter })
  if (lessons.length + mocks.length === 0)
    report.error(path.resolve(root, filter ?? contentDir), "no lesson or mock exam found here")

  const context = { root, catalog, publicDir: path.join(root, "public"), report }
  for (const lesson of lessons) await checkLesson(lesson, context)
  for (const mock of mocks) await checkMockExam(mock, context)
  if (!filter) checkExamCoverage(catalog, report)
  return { report, lessonCount: lessons.length, mockCount: mocks.length }
}
