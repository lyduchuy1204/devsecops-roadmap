import path from "node:path"

import { hasHeading } from "./lesson-source.mjs"

const EXTERNAL_LINK = /^(https?:\/\/|mailto:)/
const PAGES = new Set(["roadmap", "exams", "practice", "contribute"])

const invalid = (message) => ({ kind: "invalid", message })
const missing = (target, url) => ({ kind: "missing", message: `link points to ${target} that does not exist: ${url}` })

function findLessonProblem(url, lesson, hash, locale) {
  if (!lesson) return missing("a lesson", url)
  if (!hash) return null
  try {
    return hasHeading(path.join(lesson.dir, `${locale}.mdx`), hash) ? null : missing("a heading", url)
  } catch {
    return missing("a heading", url)
  }
}

function findPageProblem(url, locale, { tracks, exams, examIds }) {
  const [pathname, hash] = url.split("#")
  const [section, ...rest] = pathname.replace(/\/$/, "").slice(1).split("/")

  if (rest.length === 0 && PAGES.has(section)) return null
  if (section === "exams" && rest.length === 1) return examIds.has(rest[0]) ? null : missing("an exam", url)
  if (section === "exams" && rest.length === 2) {
    const mocks = exams.find(({ id }) => id === rest[0])?.mocks ?? []
    return mocks.some(({ id }) => id === rest[1]) ? null : missing("a mock exam", url)
  }
  if (section === "learn" && (rest.length === 1 || rest.length === 3)) {
    const track = tracks.get(rest[0])
    if (!track) return missing("a track", url)
    if (rest.length === 3) return findLessonProblem(url, track.lessons.get(`${rest[1]}/${rest[2]}`), hash, locale)
    return !hash || track.moduleSlugs.has(hash) ? null : missing("a module", url)
  }
  return invalid(`link does not match a page of the site: ${url}`)
}

export function findLinkProblem(url, { locale, headingIds, catalog }) {
  if (EXTERNAL_LINK.test(url)) return null
  if (url.startsWith("#")) return headingIds.has(url.slice(1)) ? null : missing("a heading", url)
  if (url.startsWith("/")) return findPageProblem(url, locale, catalog)
  return invalid(`link must start with https://, /, or #: ${url}`)
}
