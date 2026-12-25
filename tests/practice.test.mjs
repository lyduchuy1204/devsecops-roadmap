import assert from "node:assert/strict"
import { test } from "node:test"

import { ALL, matchingCount, pickQuestions } from "../src/lib/practice.ts"

const modules = [
  { value: "demo/start", label: "Start", total: 3, examTotals: { basic: 2 } },
  { value: "other/start", label: "Start", total: 4, examTotals: { basic: 0 } },
]

const questions = [
  { id: "1", moduleId: "demo/start", exams: ["basic"] },
  { id: "2", moduleId: "demo/start", exams: [] },
  { id: "3", moduleId: "other/start", exams: ["basic"] },
]

function pickedIds(filter) {
  return pickQuestions(questions, filter)
    .map((question) => question.id)
    .sort()
}

test("counts questions by exam and by module", () => {
  assert.equal(matchingCount(modules, { exam: ALL, moduleId: ALL, size: 10 }), 7)
  assert.equal(matchingCount(modules, { exam: "basic", moduleId: ALL, size: 10 }), 2)
  assert.equal(matchingCount(modules, { exam: ALL, moduleId: "other/start", size: 10 }), 4)
  assert.equal(matchingCount(modules, { exam: "missing", moduleId: "demo/start", size: 10 }), 0)
})

test("keeps modules with the same slug in different tracks apart", () => {
  assert.deepEqual(pickedIds({ exam: ALL, moduleId: "demo/start", size: 10 }), ["1", "2"])
  assert.deepEqual(pickedIds({ exam: "basic", moduleId: ALL, size: 10 }), ["1", "3"])
})

test("does not pick more questions than the session size", () => {
  assert.equal(pickQuestions(questions, { exam: ALL, moduleId: ALL, size: 2 }).length, 2)
})
