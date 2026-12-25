import assert from "node:assert/strict"
import { test } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { parseProgress, useProgress } from "../src/lib/progress.ts"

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
