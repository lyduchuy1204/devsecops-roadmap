import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const FIXTURE = fileURLToPath(new URL("../fixtures/site", import.meta.url))

export function createSite(context) {
  const root = mkdtempSync(path.join(tmpdir(), "roadmap-site-"))
  cpSync(FIXTURE, root, { recursive: true })
  context.after(() => rmSync(root, { recursive: true, force: true }))

  function edit(name, change) {
    const file = path.join(root, name)
    const before = readFileSync(file, "utf8")
    const after = change(before)
    if (after === before) throw new Error(`the edit does not change ${name}`)
    writeFileSync(file, after)
  }

  function editJson(name, change) {
    edit(name, (text) => {
      const value = JSON.parse(text)
      change(value)
      return JSON.stringify(value)
    })
  }

  return {
    root,
    edit,
    editJson,
    append: (name, text) => edit(name, (before) => `${before}\n${text}\n`),
    remove: (name) => rmSync(path.join(root, name), { recursive: true }),
    copy: (from, to) => cpSync(path.join(root, from), path.join(root, to), { recursive: true }),
  }
}
