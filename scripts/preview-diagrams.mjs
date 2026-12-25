import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

import { drawDiagram } from "../src/lib/diagram/index.ts"
import { displayName, findDiagramFiles, LOCALES, readDiagramFile } from "./lib/diagram-files.mjs"

const THEMES = ["light", "dark"]

const args = process.argv.slice(2)
const outputFlag = args.indexOf("--out")
const output = outputFlag >= 0 ? args[outputFlag + 1] : path.join(tmpdir(), "diagrams.html")
const targets = args.filter((_, index) => outputFlag < 0 || (index !== outputFlag && index !== outputFlag + 1))

const escapeHtml = (text) =>
  String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")

function shapeToSvg({ tag, className, text, textAnchor, ...attributes }) {
  const list = Object.entries({ class: className, "text-anchor": textAnchor, ...attributes })
    .filter(([, value]) => value !== undefined)
    .map(([name, value]) => `${name}="${escapeHtml(value)}"`)
    .join(" ")
  return `<${tag} ${list}>${text === undefined ? "" : escapeHtml(text)}</${tag}>`
}

function drawingToSvg(diagram, locale) {
  const { width, height, shapes } = drawDiagram(diagram, locale)
  return `<svg class="diagram" viewBox="0 0 ${width} ${height}" style="width:${width}px">${shapes.map(shapeToSvg).join("")}</svg>`
}

const files = (targets.length > 0 ? targets : ["content"]).filter(existsSync).flatMap(findDiagramFiles)
let problemCount = 0

const sections = files.map((file) => {
  const name = displayName(file)
  const { diagram, problems } = readDiagramFile(file)
  problemCount += problems.length
  for (const problem of problems) console.error(`${name}: ${problem}`)
  if (!diagram) return ""
  const cells = LOCALES.flatMap((locale) =>
    THEMES.map(
      (theme) =>
        `<div class="cell" data-theme="${theme}" data-locale="${locale}">${drawingToSvg(diagram, locale)}</div>`,
    ),
  )
  return `<section data-name="${escapeHtml(name)}"><h2>${escapeHtml(name)}</h2><div class="grid">${cells.join("")}</div></section>`
})

const globals = readFileSync("src/app/globals.css", "utf8")
const variables = [...globals.matchAll(/^(:root|\[data-theme="dark"\]) \{[\s\S]*?^\}/gm)]
  .map((match) => match[0])
  .join("\n")
const styles = readFileSync("src/app/diagram.css", "utf8").replaceAll('[data-theme="dark"]', '.cell[data-theme="dark"]')

writeFileSync(
  output,
  `<!doctype html>
<meta charset="utf-8">
<title>Diagrams</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700&family=JetBrains+Mono:wght@500&display=swap">
<style>
:root { --font-sans: Montserrat, sans-serif; --font-mono: "JetBrains Mono", monospace }
${variables.replaceAll('[data-theme="dark"]', '.cell[data-theme="dark"]')}
${styles.replace(":root {", ".cell {")}
body { margin: 24px; font-family: sans-serif; background: #888 }
h2 { font-size: 14px; color: #fff }
.grid { display: grid; grid-template-columns: repeat(2, max-content); gap: 12px }
.cell { padding: 16px; background: var(--surface) }
</style>
${sections.join("\n")}
`,
)

console.log(`${files.length} diagrams, ${problemCount} problems, preview: ${output}`)
process.exitCode = problemCount > 0 ? 1 : 0
