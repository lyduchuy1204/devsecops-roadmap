import path from "node:path"

import { locales } from "../../src/lib/i18n.ts"
import { loadCatalog, selectLessons, selectMocks } from "./catalog.mjs"
import { findManifestProblems, isBuiltInVersion, loadKubernetesSchema } from "./kubernetes-schema.mjs"
import { readManifestBlocks } from "./lesson-manifests.mjs"
import { collectLessonNodes } from "./lesson-nodes.mjs"
import { readLessonSource } from "./lesson-source.mjs"
import { findRuleProblems } from "./manifest-rules.mjs"
import { createReport } from "./report.mjs"

const KUBERNETES_VERSION = /^Kubernetes v(\d+\.\d+)/
const CLIENT_KINDS = new Set(["v1 Config"])
const LEGACY_TITLE = /legacy/i

async function readBlocks(file) {
  const { codeBlocks } = await collectLessonNodes(readLessonSource(file).body)
  return readManifestBlocks(codeBlocks)
}

export function checkManifest(manifest, { title, isPatch }, schema) {
  const name = `${manifest.apiVersion} ${manifest.kind}`
  if (schema.kinds.has(name)) {
    const problems = findManifestProblems(schema, manifest, { partial: isPatch })
    const hasValidShape = problems.length === 0
    return { status: "checked", problems: hasValidShape && !isPatch ? findRuleProblems(manifest) : problems }
  }
  if (CLIENT_KINDS.has(name) || LEGACY_TITLE.test(title) || !isBuiltInVersion(schema, manifest.apiVersion)) {
    return { status: "skipped", problems: [] }
  }
  return { status: "checked", problems: [`${name} is not in the Kubernetes API of this version`] }
}

async function checkFile(file, schema, { report, skipped }) {
  let content
  try {
    content = await readBlocks(file)
  } catch (cause) {
    report.error(file, `cannot read the lesson: ${cause.reason ?? cause.message}`)
    return 0
  }

  let checked = 0
  for (const { line, message } of content.problems) report.error(file, `line ${line}: ${message}`)
  for (const block of content.blocks) {
    for (const manifest of block.manifests) {
      const { status, problems } = checkManifest(manifest, block, schema)
      if (status === "checked") checked += 1
      else skipped.add(`${manifest.apiVersion} ${manifest.kind}`)
      for (const problem of problems) report.error(file, `line ${block.line}: ${problem}`)
    }
  }
  return checked
}

export async function validateManifests({ root, filter, loadSchema = loadKubernetesSchema }) {
  const report = createReport({ root })
  const catalog = loadCatalog(path.join(root, "content"), report)
  const context = { report, skipped: new Set() }
  let manifestCount = 0

  for (const track of catalog.tracks.values()) {
    const release = KUBERNETES_VERSION.exec(track.version)?.[1]
    if (!release) continue
    const schema = await loadSchema(release)
    const lessonDirs = selectLessons([track], { root, filter }).map(({ dir }) => dir)
    const taskDirs = selectMocks([track], { root, filter }).flatMap(({ tasks }) => tasks)
    for (const dir of [...lessonDirs, ...taskDirs]) {
      for (const locale of locales) {
        manifestCount += await checkFile(path.join(dir, `${locale}.mdx`), schema, context)
      }
    }
  }
  return { report, manifestCount, skipped: [...context.skipped].sort() }
}
