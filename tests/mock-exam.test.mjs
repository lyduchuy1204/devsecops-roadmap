import assert from "node:assert/strict"
import { test } from "node:test"

import { formatTime, lessonsToReview, parseResultCode, scoreDomains, totalScore } from "../src/lib/mock-exam.ts"
import { parseSessions } from "../src/lib/mock-session.ts"

const task = (number, domain, points) => ({
  number,
  domain,
  points,
  title: `Task ${number}`,
  minutes: 5,
  cluster: "cka",
  lessons: [{ title: domain, href: `/${domain}` }],
})
const tasks = [task(1, "storage", 6), task(2, "storage", 4), task(3, "network", 10)]

test("reads a result code, also inside the line that the script prints", () => {
  const scores = { 1: 6, 2: 0, 3: 7 }
  assert.deepEqual(parseResultCode("cka-mock-1:1=6,2=0,3=7", "cka-mock-1", tasks), scores)
  assert.deepEqual(parseResultCode("Result code: cka-mock-1:1=6,2=0,3=7\n", "cka-mock-1", tasks), scores)
  assert.equal(totalScore(scores), 13)
})

test("refuses codes of other exams, unknown tasks, and too many points", () => {
  for (const code of ["", "text", "cka-mock-2:1=6", "cka-mock-1:", "cka-mock-1:9=1", "cka-mock-1:1=7"]) {
    assert.equal(parseResultCode(code, "cka-mock-1", tasks), null, code)
  }
})

test("adds the points of each domain and names the lessons of weak tasks", () => {
  const scores = { 1: 6, 2: 0, 3: 7 }
  assert.deepEqual(scoreDomains(tasks, scores), [
    { domain: "storage", earned: 6, total: 10, ratio: 0.6 },
    { domain: "network", earned: 7, total: 10, ratio: 0.7 },
  ])
  assert.deepEqual(lessonsToReview(tasks, scores), [{ title: "storage", href: "/storage" }])
})

test("shows the remaining time", () => {
  assert.equal(formatTime(2 * 60 * 60 * 1000), "02:00:00")
  assert.equal(formatTime(61_000), "00:01:01")
  assert.equal(formatTime(-5), "00:00:00")
})

test("keeps valid sessions and drops broken ones", () => {
  const session = { mode: "exam", startedAt: 1, finishedAt: null, current: 2, done: [1], flagged: [], scores: null }
  const stored = { good: session, mode: { ...session, mode: "x" }, done: { ...session, done: ["1"] }, text: "x" }
  assert.deepEqual(parseSessions(JSON.stringify(stored)), { good: session })
  for (const raw of [null, "", "[]", "1", "{broken"]) assert.deepEqual(parseSessions(raw), {})
})
