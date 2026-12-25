import assert from "node:assert/strict"
import { test } from "node:test"

import { createSite } from "./support/site.mjs"

test("joins the roadmap with the content of open courses", async (context) => {
  const workingDir = process.cwd()
  context.after(() => process.chdir(workingDir))
  const site = createSite(context)
  site.editJson("content/roadmap.json", ({ stages }) =>
    stages[0].tracks.unshift({ ...stages[0].tracks[0], id: "later", title: "Later", status: "planned" }),
  )
  process.chdir(site.root)
  const { countQuestions, courseHours, getOpenTracks, getStages } = await import("../src/lib/courses.ts")

  const [later, demo] = getStages()[0].courses
  assert.equal(later.track, null)
  assert.deepEqual(later.title, { en: "Later", vi: "Later" })
  assert.deepEqual(later.exams, [])
  assert.deepEqual(demo.title, demo.track.title)
  assert.deepEqual(demo.exams, ["basic"])

  const open = getOpenTracks()
  assert.deepEqual(
    open.map((track) => track.id),
    ["demo"],
  )
  assert.equal(
    countQuestions(open),
    open[0].lessons.reduce((total, lesson) => total + lesson.questionCount, 0),
  )
  assert.equal(countQuestions(open, "nope"), 0)
  assert.equal(courseHours({ minutes: 10 }), 1)
  assert.equal(courseHours({ minutes: 150 }), 3)
})
