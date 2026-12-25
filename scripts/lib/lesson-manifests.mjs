import path from "node:path"

import yaml from "js-yaml"

const HEREDOC = /<<-?\s*(['"]?)(\w+)\1[^\n]*\n([\s\S]*?)\n\s*\2\s*$/gm
const KUSTOMIZE_GROUP = "kustomize.config.k8s.io/"

const readTitle = (meta) => /title="([^"]+)"/.exec(meta ?? "")?.[1] ?? null
const isManifest = (value) => Boolean(value?.apiVersion && value.kind)
const expandList = (value) => (value.kind === "List" && Array.isArray(value.items) ? value.items : [value])

function findYamlTexts({ lang, content }) {
  if (lang === "yaml") return [content]
  if (lang === "bash") return [...content.matchAll(HEREDOC)].map((match) => match[3]).filter(looksLikeManifest)
  return []
}

function looksLikeManifest(text) {
  return /^apiVersion:/m.test(text)
}

function parseManifests(text) {
  if (text.includes("{{")) return []
  return yaml.loadAll(text, null, { schema: yaml.JSON_SCHEMA }).filter(isManifest).flatMap(expandList)
}

function findPatchFiles(blocks) {
  const files = blocks.flatMap(({ title, manifests }) =>
    manifests
      .filter(({ apiVersion }) => title && apiVersion.startsWith(KUSTOMIZE_GROUP))
      .flatMap(({ patches }) => patches ?? [])
      .filter((patch) => patch.path)
      .map((patch) => path.posix.join(path.posix.dirname(title), patch.path)),
  )
  return new Set(files)
}

export function readManifestBlocks(codeBlocks) {
  const problems = []
  const blocks = codeBlocks.flatMap((block) =>
    findYamlTexts(block).map((text) => {
      const { line } = block
      const title = readTitle(block.meta)
      try {
        return { line, title, manifests: parseManifests(text) }
      } catch (cause) {
        problems.push({ line, message: `cannot read YAML: ${cause.reason ?? cause.message}` })
        return { line, title, manifests: [] }
      }
    }),
  )
  const patchFiles = findPatchFiles(blocks)
  return { problems, blocks: blocks.map((block) => ({ ...block, isPatch: patchFiles.has(block.title) })) }
}
