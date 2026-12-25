import assert from "node:assert/strict"
import { test } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { parseProgress, summarizeProgress, useProgress } from "../src/lib/progress.ts"

function ProgressText() {
  return JSON.stringify(useProgress())
}

test("gives an empty map when nothing is stored", () => {
  assert.equal(renderToStaticMarkup(createElement(ProgressText)), "{}")
})

test("gives an empty map for stored values that are not a map", () => {
  for (const raw of [null, "", "null", "[1]", "12", '"text"', "{broken"]) {
    assert.deepEqual(parseProgress(raw), {})
  }
})

test("keeps completed lessons and drops invalid entries", () => {
  assert.deepEqual(parseProgress('{"demo/start/first":5,"demo/start/second":null}'), { "demo/start/first": 5 })
})

test("finds the next lesson and rounds the percentage down", () => {
  const lessons = [{ id: "a" }, { id: "b" }, { id: "c" }]
  assert.deepEqual(summarizeProgress(lessons, {}), { done: 0, next: { id: "a" }, percent: 0 })
  assert.deepEqual(summarizeProgress(lessons, { a: 1, c: 1, other: 1 }), { done: 2, next: { id: "b" }, percent: 66 })
  assert.deepEqual(summarizeProgress(lessons, { a: 1, b: 1, c: 1 }), { done: 3, next: undefined, percent: 100 })
  assert.deepEqual(summarizeProgress([], {}), { done: 0, next: undefined, percent: 0 })
})
