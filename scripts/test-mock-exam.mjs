import { spawnSync } from "node:child_process"
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { homedir } from "node:os"
import path from "node:path"

import { collectLessonNodes } from "./lib/lesson-nodes.mjs"
import { readLessonSource } from "./lib/lesson-source.mjs"

const TASK_RESULT = /^Task (\d+) {2}(\d+)\/(\d+)/m
const SOLUTION_TIMEOUT = 10 * 60 * 1000
const LOG_LINES = 60

const passed = []

const [exam, mock, ...selected] = process.argv.slice(2)
const mockDir = path.join("content", "kubernetes", "exams", exam, mock)
const tasks = readdirSync(mockDir)
  .filter((name) => /^\d+-/.test(name))
  .map((name) => ({ number: String(Number.parseInt(name, 10)), dir: path.join(mockDir, name) }))
  .filter(({ number }) => selected.length === 0 || selected.includes(number))

function lab(command, ...numbers) {
  const { status, stdout, stderr } = spawnSync("labs/exam.sh", [command, exam, mock, ...numbers], { encoding: "utf8" })
  return { status, output: `${stdout}${stderr}` }
}

function score(number) {
  const { output } = lab("check", number)
  const [, , earned, total] = TASK_RESULT.exec(output) ?? []
  return { earned: Number(earned), total: Number(total), output }
}

async function applySolution({ number, dir }) {
  const { codeBlocks } = await collectLessonNodes(readLessonSource(path.join(dir, "en.mdx")).body)
  const cwd = path.join(homedir(), `${exam}-${mock}`, number)
  const logs = []
  for (const { lang, meta, content } of codeBlocks.filter(({ isSolution }) => isSolution)) {
    const title = /title="([^"]+)"/.exec(meta ?? "")?.[1]
    if (title) {
      const file = path.join(cwd, title)
      mkdirSync(path.dirname(file), { recursive: true })
      writeFileSync(file, `${content}\n`)
    } else if (lang === "bash") {
      const run = spawnSync("bash", ["-c", content], { cwd, encoding: "utf8", timeout: SOLUTION_TIMEOUT })
      logs.push(`$ ${content}\n${run.stdout}${run.stderr}`)
    }
  }
  return logs.join("\n")
}

function annotate(level, title, text) {
  console.log(`${title}: ${text}`)
  if (!process.env.GITHUB_ACTIONS) return
  const message = text.replaceAll("%", "%25").replaceAll("\r", "").replaceAll("\n", "%0A")
  console.log(`::${level} title=${title}::${message}`)
}

function report({ number }, problem, log) {
  annotate("error", `${mock} task ${number}`, `${problem}\n\n${lastLines(log)}`)
}

const lastLines = (log) => log.trim().split("\n").slice(-LOG_LINES).join("\n")

async function testTask(task) {
  const { cluster, points } = JSON.parse(readFileSync(path.join(task.dir, "task.json"), "utf8"))
  spawnSync("kubectl", ["config", "use-context", `kind-${cluster}`], { stdio: "ignore" })

  const before = score(task.number)
  if (before.total !== points) {
    report(task, `check.sh gives ${before.total} points, task.json says ${points}`, before.output)
    return false
  }
  if (before.earned > points / 3) {
    report(task, `${before.earned} of ${points} points before any work`, before.output)
    return false
  }

  const log = await applySolution(task)
  const after = score(task.number)
  if (after.earned !== points) {
    report(task, `the solution gets ${after.earned} of ${points} points`, `${log}\n${after.output}`)
    return false
  }
  passed.push(`task ${task.number}: ${before.earned} points before, ${after.earned} of ${points} after the solution`)
  return true
}

const started = lab("start", ...selected)
if (started.status !== 0) {
  annotate("error", `${mock} did not start`, lastLines(started.output))
  process.exit(1)
}
for (const task of tasks) await testTask(task)
annotate("notice", `${mock}: ${passed.length} of ${tasks.length} solutions get all points`, passed.join("\n"))
process.exitCode = passed.length === tasks.length ? 0 : 1
