import path from "node:path"

import { checkExamCoverage, loadCatalog } from "./catalog.mjs"
import { checkLesson } from "./lesson-check.mjs"
import { createReport } from "./report.mjs"

function contains(parent, child) {
  const relative = path.relative(parent, child)
  return !relative.startsWith("..") && !path.isAbsolute(relative)
}

export async function validateContent({ root, strict = false, filter }) {
  const report = createReport({ root, strict })
  const contentDir = path.join(root, "content")
  const catalog = loadCatalog(contentDir, report)
  const target = filter ? path.resolve(root, filter) : contentDir

  const lessons = [...catalog.tracks.values()]
    .flatMap((track) => [...track.lessons.values()])
    .filter(({ dir }) => contains(target, dir) || contains(dir, target))
  if (lessons.length === 0) report.error(target, "no lesson found here")

  for (const lesson of lessons) {
    await checkLesson(lesson, { catalog, publicDir: path.join(root, "public"), report })
  }
  if (!filter) checkExamCoverage(catalog, report)
  return { report, lessonCount: lessons.length }
}
