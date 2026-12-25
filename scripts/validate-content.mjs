import { validateContent } from "./lib/content-validator.mjs"
import { printReport } from "./lib/report.mjs"

const args = process.argv.slice(2)
const { report, lessonCount, mockCount } = await validateContent({
  root: process.cwd(),
  strict: args.includes("--strict"),
  filter: args.find((arg) => !arg.startsWith("--")),
})
printReport(report, `${lessonCount} lessons and ${mockCount} mock exams checked`)
