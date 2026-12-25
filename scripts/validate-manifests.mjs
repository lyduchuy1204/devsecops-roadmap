import { validateManifests } from "./lib/manifest-validator.mjs"
import { printReport } from "./lib/report.mjs"

const { report, manifestCount, skipped } = await validateManifests({ root: process.cwd(), filter: process.argv[2] })
for (const name of skipped) console.log(`skipped  ${name} is not in the Kubernetes API`)
printReport(report, `${manifestCount} manifests checked`)
