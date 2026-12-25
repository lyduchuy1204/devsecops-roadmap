import assert from "node:assert/strict"
import { test } from "node:test"

import { switchLocalePath } from "../src/lib/i18n.ts"

test("replaces the language of a path", () => {
  assert.equal(switchLocalePath("/en/learn/demo", "vi"), "/vi/learn/demo")
  assert.equal(switchLocalePath("/en", "vi"), "/vi")
  assert.equal(switchLocalePath("/vi/exams", "vi"), "/vi/exams")
})

test("adds the language when the path has none", () => {
  assert.equal(switchLocalePath("/", "vi"), "/vi")
  assert.equal(switchLocalePath("/roadmap", "en"), "/en/roadmap")
})

test("does not take a longer word for a language", () => {
  assert.equal(switchLocalePath("/english/en", "vi"), "/vi/english/en")
})
