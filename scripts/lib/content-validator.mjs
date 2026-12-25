import path from "node:path"

import { checkExamCoverage, loadCatalog, selectLessons } from "./catalog.mjs"
import { checkLesson } from "./lesson-check.mjs"
import { createReport } from "./report.mjs"

export async function validateContent({ root, strict = false, filter }) {
  const report = createReport({ root, strict })
  const contentDir = path.join(root, "content")
  const catalog = loadCatalog(contentDir, report)
  const lessons = selectLessons([...catalog.tracks.values()], { root, filter })
  if (lessons.length === 0) report.error(path.resolve(root, filter ?? contentDir), "no lesson found here")

  for (const lesson of lessons) {
    await checkLesson(lesson, { catalog, publicDir: path.join(root, "public"), report })
  }
  if (!filter) checkExamCoverage(catalog, report)
  return { report, lessonCount: lessons.length }
}
