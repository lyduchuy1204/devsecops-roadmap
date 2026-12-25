import assert from "node:assert/strict"
import { test } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { useProgress } from "../src/lib/progress.ts"

function ProgressText() {
  return JSON.stringify(useProgress())
}

test("gives an empty map when nothing is stored", () => {
  assert.equal(renderToStaticMarkup(createElement(ProgressText)), "{}")
})
