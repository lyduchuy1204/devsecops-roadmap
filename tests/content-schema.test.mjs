import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"

import { examSchema, lessonMetaSchema, quizSchema, roadmapSchema } from "../src/lib/content-schema.ts"
import { parseLessonFile } from "../src/lib/lesson-file.ts"

const readFixture = (name) =>
  JSON.parse(readFileSync(new URL(`fixtures/site/content/${name}`, import.meta.url), "utf8"))
const messagesOf = (schema, value) => schema.safeParse(value).error?.issues.map(({ message }) => message) ?? []

function readQuiz(change) {
  const quiz = readFixture("demo/modules/01-start/01-first/quiz.json")
  change(quiz)
  return quiz
}

test("accepts a correct quiz", () => {
  assert.deepEqual(messagesOf(quizSchema, readFixture("demo/modules/01-start/01-first/quiz.json")), [])
})

test("checks the answers of a question", () => {
  const cases = [
    [[2], "has an index that is out of range"],
    [[0, 0], "has an index that is repeated"],
    [[0, 1], "marks all options as correct"],
  ]
  for (const [answer, message] of cases) {
    const quiz = readQuiz((questions) => (questions[0].answer = answer))
    assert.deepEqual(messagesOf(quizSchema, quiz), [message])
  }
})

test("needs three questions and text in both languages", () => {
  assert.deepEqual(
    messagesOf(
      quizSchema,
      readQuiz((questions) => questions.pop()),
    ),
    ["needs at least 3 questions"],
  )
  const quiz = readQuiz((questions) => (questions[0].question.vi = "  "))
  assert.deepEqual(messagesOf(quizSchema, quiz), ["must not be empty"])
})

test("accepts only https references", () => {
  const meta = { minutes: 5, exams: [], references: [{ title: "Docs", url: "http://example.com" }] }
  assert.deepEqual(messagesOf(lessonMetaSchema, meta), ["must be a URL that starts with https://"])
})

test("gives an empty lesson list to a competency without lessons", () => {
  const exam = readFixture("demo/exams/basic.json")
  delete exam.domains[0].competencies[0].lessons
  assert.deepEqual(examSchema.parse(exam).domains[0].competencies[0].lessons, [])
})

test("needs domain weights of 100", () => {
  const exam = readFixture("demo/exams/basic.json")
  exam.domains[0].weight = 90
  assert.deepEqual(messagesOf(examSchema, exam), ["domain weights add up to 90, not 100"])
})

test("rejects an unknown status and an unknown key in the roadmap", () => {
  const roadmap = readFixture("roadmap.json")
  roadmap.stages[0].tracks[0].status = "soon"
  roadmap.stages[0].tracks[0].topic = []
  assert.equal(messagesOf(roadmapSchema, roadmap).length, 2)
})

test("reads YAML frontmatter and refuses JavaScript", () => {
  assert.deepEqual(parseLessonFile("---\ntitle: Pods\n---\nText"), { data: { title: "Pods" }, content: "Text" })
  for (const language of ["js", "javascript"]) {
    assert.throws(() => parseLessonFile(`---${language}\n{ title: "Pods" }\n---\nText`), /must be YAML/)
  }
})
