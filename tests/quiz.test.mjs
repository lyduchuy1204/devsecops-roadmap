import assert from "node:assert/strict"
import { test } from "node:test"

import { isCorrect, toQuizItem } from "../src/lib/quiz.ts"

const single = { answer: [1] }
const multiple = { answer: [0, 2] }

test("accepts the correct option", () => {
  assert.equal(isCorrect(single, [1]), true)
})

test("rejects a wrong option, no option, and an extra option", () => {
  assert.equal(isCorrect(single, [0]), false)
  assert.equal(isCorrect(single, []), false)
  assert.equal(isCorrect(single, [1, 0]), false)
})

test("needs all correct options in any order", () => {
  assert.equal(isCorrect(multiple, [2, 0]), true)
  assert.equal(isCorrect(multiple, [0]), false)
  assert.equal(isCorrect(multiple, [0, 1]), false)
})

test("reads the text of one language", () => {
  const localized = (name) => ({ en: `${name} en`, vi: `${name} vi` })
  const question = {
    id: "demo/start/first#1",
    question: localized("question"),
    options: [localized("a"), localized("b")],
    answer: [0],
    explanation: localized("explanation"),
    lessonTitle: localized("lesson"),
    lessonPath: "/learn/demo/start/first",
    trackId: "demo",
    moduleSlug: "start",
    exams: ["basic"],
  }
  assert.deepEqual(toQuizItem(question, "vi"), {
    id: "demo/start/first#1",
    question: "question vi",
    options: ["a vi", "b vi"],
    answer: [0],
    explanation: "explanation vi",
    lessonTitle: "lesson vi",
    lessonUrl: "/vi/learn/demo/start/first",
    moduleId: "demo/start",
    exams: ["basic"],
  })
})
