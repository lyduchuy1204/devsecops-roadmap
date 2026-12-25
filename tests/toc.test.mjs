import assert from "node:assert/strict"
import { test } from "node:test"

import { extractSections, extractToc, labId, scanLines } from "../src/lib/toc.ts"

const lines = (...parts) => parts.join("\n")
const idsOf = (source) => extractToc(source).map(({ id }) => id)

test("lists level 2 and level 3 headings", () => {
  assert.deepEqual(extractToc("## First\n\n### Second\n\n#### Third"), [
    { id: "first", text: "First", level: 2 },
    { id: "second", text: "Second", level: 3 },
  ])
})

test("ignores headings inside a nested code block", () => {
  const source = lines("## Before", "````mdx", "```bash", "## inside", "```", "## still inside", "````", "## After")
  assert.deepEqual(idsOf(source), ["before", "after"])
})

test("does not close a code block with another marker or with an info string", () => {
  const source = lines("~~~text", "```", "## inside", "~~~text", "## still inside", "~~~~", "## After")
  assert.deepEqual(idsOf(source), ["after"])
})

test("handles code blocks that are indented in a list", () => {
  const source = lines("- Item", "", "  ```bash", "  ## inside", "  ```", "", "## After")
  assert.deepEqual(idsOf(source), ["after"])
})

test("does not open a code block from inline code with three backticks", () => {
  assert.deepEqual(idsOf(lines("```inline``` text", "## After")), ["after"])
})

test("keeps code and underscores in headings", () => {
  assert.deepEqual(extractToc("## Run `kubectl get <pod>` in _helpers.tpl and my_file\n## An _important_ **step**"), [
    {
      id: "run-kubectl-get-pod-in-_helperstpl-and-my_file",
      text: "Run kubectl get <pod> in _helpers.tpl and my_file",
      level: 2,
    },
    { id: "an-important-step", text: "An important step", level: 2 },
  ])
})

test("uses the text of a link in a heading", () => {
  assert.deepEqual(extractToc("## Read [the docs](https://example.com)"), [
    { id: "read-the-docs", text: "Read the docs", level: 2 },
  ])
})

test("numbers repeated headings, and counts the levels that are not listed", () => {
  assert.deepEqual(idsOf("## Set up\n#### Set up\n### Set up"), ["set-up", "set-up-2"])
})

test("lists lab titles with an id that differs from an equal heading", () => {
  const source = lines("## Set up", '<Lab title="Set up">', "", "### Set up", "", "</Lab>")
  assert.deepEqual(extractToc(source), [
    { id: "set-up", text: "Set up", level: 2 },
    { id: "lab-set-up", text: "Set up", level: 3 },
    { id: "set-up-1", text: "Set up", level: 3 },
  ])
  assert.equal(labId("Set up"), "lab-set-up")
})

test("ignores a lab inside a code block", () => {
  assert.deepEqual(idsOf(lines("```mdx", '<Lab title="Example">', "```")), [])
})

test("tells text, code, and fences apart", () => {
  assert.deepEqual(
    scanLines(lines("text", "```", "code", "```")).map(({ kind }) => kind),
    ["text", "fence", "code", "fence"],
  )
})

test("splits the search text at level 2 headings", () => {
  const source = lines(
    "Intro with `<none>`.",
    "## First",
    "<Callout>",
    "Text.",
    "</Callout>",
    '<Lab title="Try it">',
    "```bash",
    "## comment",
    "```",
    "## Second",
  )
  assert.deepEqual(extractSections(source), [
    { id: "", heading: "", text: "Intro with <none>." },
    { id: "first", heading: "First", text: "Text. Try it ## comment" },
    { id: "second", heading: "Second", text: "" },
  ])
})
