import assert from "node:assert/strict"
import { test } from "node:test"

import { validateContent } from "../scripts/lib/content-validator.mjs"
import { createSite } from "./support/site.mjs"

const MOCK = "content/demo/exams/basic/mock-1"
const TASK = `${MOCK}/01-create-file`

const cases = [
  [
    "points that do not match the weight",
    (site) => site.editJson(`${TASK}/task.json`, (task) => (task.points = 90)),
    'domain "all" has 90 points, the exam gives it 100',
  ],
  [
    "more minutes than the exam",
    (site) => site.editJson(`${TASK}/task.json`, (task) => (task.minutes = 61)),
    "the tasks take 61 minutes, the exam has 60",
  ],
  [
    "an unknown cluster",
    (site) => site.editJson(`${TASK}/task.json`, (task) => (task.cluster = "none")),
    'cluster "none" does not exist',
  ],
  [
    "an unknown domain",
    (site) => site.editJson(`${TASK}/task.json`, (task) => (task.domain = "none")),
    'domain "none" is not a domain of the exam',
  ],
  [
    "an unknown lesson",
    (site) => site.editJson(`${TASK}/task.json`, (task) => (task.lessons = ["start/none"])),
    'lesson "start/none" does not exist',
  ],
  ["a missing script", (site) => site.remove(`${TASK}/check.sh`), "check.sh is missing"],
  ["a missing translation", (site) => site.remove(`${TASK}/vi.mdx`), "file is missing"],
  [
    "a gap in the numbers",
    (site) => (site.copy(TASK, `${MOCK}/03-next`), site.remove(TASK)),
    "this is task 1 of the mock exam",
  ],
  [
    "different code in the languages",
    (site) => site.edit(`${TASK}/vi.mdx`, (text) => text.replace("touch a.txt", "touch b.txt")),
    "code block 1 is different",
  ],
  [
    "a second solution",
    (site) =>
      ["en", "vi"].forEach((locale) => site.append(`${TASK}/${locale}.mdx`, "<Solution>\n\nText.\n\n</Solution>")),
    "exactly one <Solution>",
  ],
  [
    "a manifest without a title",
    (site) =>
      ["en", "vi"].forEach((locale) =>
        site.edit(`${TASK}/${locale}.mdx`, (text) => text.replace("```bash", "```yaml")),
      ),
    "a manifest in the solution needs a title",
  ],
]

test("accepts a complete mock exam", async (context) => {
  const { report, mockCount } = await validateContent({ root: createSite(context).root, strict: true })
  assert.deepEqual(report.errors, [])
  assert.equal(mockCount, 1)
})

for (const [name, change, message] of cases) {
  test(`reports ${name}`, async (context) => {
    const site = createSite(context)
    change(site)
    const { report } = await validateContent({ root: site.root, strict: true })
    assert.ok(
      report.errors.some((error) => error.includes(message)),
      report.errors.join("\n") || "no error",
    )
  })
}
