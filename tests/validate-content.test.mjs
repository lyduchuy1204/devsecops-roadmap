import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

import { validateContent } from "../scripts/lib/content-validator.mjs"
import { createSite } from "./support/site.mjs"

const SCRIPT = fileURLToPath(new URL("../scripts/validate-content.mjs", import.meta.url))
const LESSON = "content/demo/modules/01-start/02-second"
const FIRST_LESSON = "content/demo/modules/01-start/01-first"
const EXAM = "content/demo/exams/basic.json"

const append = (text) => (site) => {
  site.append(`${LESSON}/en.mdx`, text)
  site.append(`${LESSON}/vi.mdx`, text)
}

const badText = [
  ["a script", '<script src="https://example.com/x.js"></script>', "component <script> is not available"],
  ["an iframe", '<iframe src="https://example.com" />', "component <iframe> is not available"],
  ["an HTML tag in a sentence", "A <b>word</b> here.", "component <b> is not available"],
  ["a fragment", "<>text</>", "component <> is not available"],
  ["an unknown component", "<Video />", "component <Video> is not available"],
  ["an expression", "{process.env.HOME}", '"{process.env.HOME}" is an expression'],
  ["an expression in a sentence", "Home: {process.env.HOME}", '"{process.env.HOME}" is an expression'],
  ["an import", 'import fs from "node:fs"', "import and export are not allowed"],
  ["an export", "export const value = 1", "import and export are not allowed"],
  ["an attribute expression", "<Lab title={process.env.HOME}>\n\nText.\n\n</Lab>", "<Lab> title must be text"],
  ["a spread attribute", "<Steps {...process.env}>\n\nText.\n\n</Steps>", "<Steps> has an expression in braces"],
  [
    "an expression in the tab labels",
    "<Tabs labels={[process.env.HOME]} />",
    "<Tabs> labels must be a list of strings",
  ],
  ["an unknown attribute", '<Lab title="Try" onClick="x">\n\nText.\n\n</Lab>', '<Lab> has no attribute "onClick"'],
  ["a lab without a title", "<Lab>\n\nText.\n\n</Lab>", '<Lab> needs the attribute "title"'],
  ["a more block without a title", "<More>\n\nText.\n\n</More>", '<More> needs the attribute "title"'],
  ["a heading in a more block", '<More title="A">\n\n### B\n\n</More>', "a heading inside <More>"],
  ["a Mermaid diagram", "```mermaid\nflowchart LR\n```", "Mermaid is not available"],
  ["a link to a missing track", "[x](/learn/aws)", "link points to a track that does not exist: /learn/aws"],
  ["a link into a missing track", "[x](/learn/aws/none/none)", "link points to a track that does not exist"],
  ["a link to a missing lesson", "[x](/learn/demo/start/none)", "link points to a lesson that does not exist"],
  ["a link to a missing exam", "[x](/exams/nope)", "link points to an exam that does not exist: /exams/nope"],
  ["a link to a missing heading", "[x](/learn/demo/start/first#nope)", "link points to a heading that does not exist"],
  ["a link to a missing heading on the page", "[x](#nope)", "link points to a heading that does not exist: #nope"],
  [
    "a link reference to a missing exam",
    "[x][ref]\n\n[ref]: /exams/nope",
    "link points to an exam that does not exist",
  ],
  ["a link to an unknown page", "[x](/about)", "link does not match a page of the site: /about"],
  ["a link with JavaScript", "[x](javascript:alert)", "link must start with https://, /, or #"],
  ["a missing Markdown image", "![x](/images/none.svg)", "image does not exist: public/images/none.svg"],
  ["a wrong callout type", '<Callout type="danger">\n\nText.\n\n</Callout>', 'Callout type "danger" is not valid'],
  ["a level 1 heading", "# Title", "do not use a level 1 heading"],
  ["two labs with one title", '<Lab title="A" />\n\n<Lab title="A" />', 'another heading has the same id "lab-a"'],
  ["a heading that the list cannot read", "Title\n---", "the table of contents has"],
  ["an open code block", "```bash\nls", "a code block is not closed"],
  ["an em dash", "One \u2014 two", "en dash or em dash"],
  ["an emoji", "Done \u2705", "emoji or a decorative symbol"],
  ["a semicolon", "One; two", "semicolon in prose"],
  ["broken MDX", "<Steps>", "MDX does not compile"],
]

const badFiles = [
  [
    "a missing image next to an alt text with >",
    (site) => site.edit(`${FIRST_LESSON}/en.mdx`, (text) => text.replace("demo.svg", "none.svg")),
    "image does not exist: public/images/none.svg",
  ],
  [
    "JavaScript in the frontmatter",
    (site) => site.edit(`${LESSON}/en.mdx`, (text) => text.replace("---", "---js")),
    "frontmatter must be YAML",
  ],
  [
    "a missing description",
    (site) => site.edit(`${LESSON}/en.mdx`, (text) => text.replace(/^description.*\n/m, "")),
    "frontmatter description",
  ],
  ["a missing language", (site) => site.remove(`${LESSON}/vi.mdx`), "vi.mdx: file is missing"],
  ["a missing quiz", (site) => site.remove(`${LESSON}/quiz.json`), "quiz.json: file is missing"],
  ["a missing track file", (site) => site.remove("content/demo/track.json"), "track.json: file is missing"],
  [
    "a wrong answer index",
    (site) => site.editJson(`${LESSON}/quiz.json`, (quiz) => (quiz[1].answer = [7])),
    "question 2.answer: has an index that is out of range",
  ],
  [
    "an unknown exam",
    (site) => site.editJson(`${LESSON}/meta.json`, (meta) => (meta.exams = ["nope"])),
    'unknown exam "nope"',
  ],
  ["a broken roadmap", (site) => site.edit("content/roadmap.json", () => "{"), "roadmap.json: cannot read JSON"],
  [
    "a wrong status in the roadmap",
    (site) => site.editJson("content/roadmap.json", ({ stages }) => (stages[0].tracks[0].status = "soon")),
    "roadmap.json: stages[0].tracks[0].status",
  ],
  [
    "a track in the roadmap without content",
    (site) => site.editJson("content/roadmap.json", ({ stages }) => (stages[0].tracks[0].id = "aws")),
    'track "aws" is available but content/aws does not exist',
  ],
  [
    "a track in the roadmap without a cover image",
    (site) => site.remove("public/images/courses/demo.svg"),
    'track "demo" needs a cover image: public/images/courses/demo.svg',
  ],
  [
    "a competency without lessons",
    (site) => site.editJson(EXAM, ({ domains }) => delete domains[0].competencies[0].lessons),
    'no lesson covers "Know the start"',
  ],
  [
    "a competency with a missing lesson",
    (site) => site.editJson(EXAM, ({ domains }) => domains[0].competencies[0].lessons.push("start/none")),
    'lesson "start/none" does not exist',
  ],
  ["an exam id that is not the file name", (site) => site.editJson(EXAM, (exam) => (exam.id = "other")), 'id "other"'],
  [
    "an empty module title",
    (site) => site.editJson("content/demo/modules/01-start/module.json", (file) => (file.title.vi = "")),
    "module.json: title.vi: must not be empty",
  ],
  ["a wrong folder name", (site) => site.copy(LESSON, "content/demo/modules/01-start/third"), "folder name must look"],
  ["two folders with one URL", (site) => site.copy(LESSON, `${FIRST_LESSON}/../03-second`), "same URL"],
  [
    "different code in the two languages",
    (site) => site.edit(`${FIRST_LESSON}/vi.mdx`, (text) => text.replace("brew install tool", "brew install other")),
    "code block 2 is different",
  ],
  [
    "different headings in the two languages",
    (site) => site.append(`${LESSON}/vi.mdx`, "### Thêm"),
    "do not have the same heading structure",
  ],
  [
    "different components in the two languages",
    (site) => site.append(`${LESSON}/vi.mdx`, "<Steps />"),
    "do not use the same components",
  ],
]

const badContent = [...badText.map(([name, text, expected]) => [name, append(text), expected]), ...badFiles]

test("accepts the fixture site", async (context) => {
  const { report, lessonCount } = await validateContent({ root: createSite(context).root, strict: true })
  assert.deepEqual([...report.errors, ...report.warnings], [])
  assert.equal(lessonCount, 2)
})

for (const [name, change, expected] of badContent) {
  test(`reports ${name}`, async (context) => {
    const site = createSite(context)
    change(site)
    const { report } = await validateContent({ root: site.root, strict: true })
    assert.ok(
      report.errors.some((message) => message.includes(expected)),
      `expected "${expected}" in:\n${report.errors.join("\n")}`,
    )
  })
}

test("gives the line in the file", async (context) => {
  const site = createSite(context)
  site.append(`${LESSON}/en.mdx`, "<Video />")
  const { report } = await validateContent({ root: site.root, strict: true })
  assert.ok(report.errors.includes(`${LESSON}/en.mdx: line 12: component <Video> is not available`))
})

test("only warns about missing pages without strict", async (context) => {
  const site = createSite(context)
  append("[x](/exams/nope)")(site)
  const { report } = await validateContent({ root: site.root })
  assert.deepEqual(report.errors, [])
  assert.equal(report.warnings.length, 2)
})

test("checks only the lessons of a path", async (context) => {
  const site = createSite(context)
  site.append(`${LESSON}/en.mdx`, "<Video />")
  const other = await validateContent({ root: site.root, filter: FIRST_LESSON })
  assert.equal(other.lessonCount, 1)
  assert.deepEqual(other.report.errors, [])

  const file = await validateContent({ root: site.root, filter: `${LESSON}/en.mdx` })
  assert.equal(file.lessonCount, 1)
  assert.ok(file.report.errors.length > 0)

  const nothing = await validateContent({ root: site.root, filter: "content/none" })
  assert.deepEqual(nothing.report.errors, ["content/none: no lesson or mock exam found here"])
})

test("sets the exit code of the command", (context) => {
  const site = createSite(context)
  const run = () => spawnSync(process.execPath, [SCRIPT, "--strict"], { cwd: site.root, encoding: "utf8" })
  assert.equal(run().status, 0)
  append("[x](/exams/nope)")(site)
  const failed = run()
  assert.equal(failed.status, 1)
  assert.match(failed.stdout, /2 lessons and 1 mock exams checked, 2 errors, 0 warnings/)
})
