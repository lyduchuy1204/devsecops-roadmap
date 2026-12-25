import { existsSync } from "node:fs"
import path from "node:path"

import { mockTaskSchema, taskFrontmatterSchema } from "../../src/lib/content-schema.ts"
import { readJson } from "./json-files.mjs"
import { checkTranslations } from "./lesson-check.mjs"

const SCRIPTS = ["setup.sh", "check.sh"]

function checkSolution(file, { components, codeBlocks }, report) {
  if (components.filter(({ name }) => name === "Solution").length !== 1) {
    report.error(file, "a task needs exactly one <Solution>")
  }
  for (const { line, lang, meta, isSolution } of codeBlocks) {
    if (isSolution && lang === "yaml" && !/title="[^"]+"/.test(meta ?? "")) {
      report.error(file, `line ${line}: a manifest in the solution needs a title, so that the test can write the file`)
    }
  }
}

async function checkTask(dir, { exam, lessons }, context) {
  const { root, report } = context
  const file = path.join(dir, "task.json")
  const task = readJson(file, mockTaskSchema, report)
  for (const script of SCRIPTS) {
    if (!existsSync(path.join(dir, script))) report.error(dir, `${script} is missing`)
  }
  const found = await checkTranslations(dir, { ...context, schema: taskFrontmatterSchema, needsHeading: false })
  if (found) checkSolution(path.join(dir, "en.mdx"), found, report)
  if (!task) return null

  if (!existsSync(path.join(root, "labs", "clusters", `${task.cluster}.yaml`))) {
    report.error(file, `cluster "${task.cluster}" does not exist in labs/clusters`)
  }
  if (exam && !exam.domains.some(({ id }) => id === task.domain)) {
    report.error(file, `domain "${task.domain}" is not a domain of the exam`)
  }
  for (const ref of task.lessons) {
    if (!lessons.has(ref)) report.missing(file, `lesson "${ref}" does not exist`)
  }
  return task
}

export async function checkMockExam(mock, context) {
  const { exam, dir, tasks: taskDirs } = mock
  const file = path.join(dir, "mock.json")
  const tasks = []
  for (const [index, taskDir] of taskDirs.entries()) {
    if (Number.parseInt(path.basename(taskDir), 10) !== index + 1) {
      context.report.error(
        taskDir,
        `this is task ${index + 1} of the mock exam, so its folder must start with that number`,
      )
    }
    tasks.push(await checkTask(taskDir, mock, context))
  }
  if (!exam || tasks.includes(null)) return

  for (const { id, weight } of exam.domains) {
    const points = tasks.filter(({ domain }) => domain === id).reduce((sum, task) => sum + task.points, 0)
    if (points !== weight)
      context.report.error(file, `domain "${id}" has ${points} points, the exam gives it ${weight}`)
  }
  const minutes = tasks.reduce((sum, task) => sum + task.minutes, 0)
  if (minutes > exam.facts.durationMinutes) {
    context.report.error(file, `the tasks take ${minutes} minutes, the exam has ${exam.facts.durationMinutes}`)
  }
}
