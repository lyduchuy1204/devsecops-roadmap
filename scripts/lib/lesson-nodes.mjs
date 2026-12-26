import { compile } from "@mdx-js/mdx"
import rehypeSlug from "rehype-slug"
import remarkGfm from "remark-gfm"

import { labId } from "../../src/lib/toc.ts"

const REQUIRED = true
const OPTIONAL = false

const COMPONENTS = new Map([
  ["Callout", { type: OPTIONAL, title: OPTIONAL }],
  ["Diagram", { name: REQUIRED }],
  [
    "Figure",
    { src: REQUIRED, alt: REQUIRED, caption: OPTIONAL, source: OPTIONAL, sourceUrl: OPTIONAL, license: OPTIONAL },
  ],
  ["Lab", { title: REQUIRED }],
  ["More", { title: REQUIRED }],
  ["Solution", { title: OPTIONAL }],
  ["Steps", {}],
  ["Tab", {}],
  ["Tabs", { labels: REQUIRED }],
])

const lineOf = (node) => node.position?.start.line ?? 1

function isStringList(value) {
  const expression = value?.data?.estree?.body[0]?.expression
  return (
    expression?.type === "ArrayExpression" &&
    expression.elements.length > 0 &&
    expression.elements.every((element) => element?.type === "Literal" && typeof element.value === "string")
  )
}

function findAttributeProblem(component, allowed, attribute) {
  if (attribute.type === "mdxJsxExpressionAttribute") return `<${component}> has an expression in braces`
  if (!Object.hasOwn(allowed, attribute.name)) return `<${component}> has no attribute "${attribute.name}"`
  if (component === "Tabs" && attribute.name === "labels") {
    return isStringList(attribute.value) ? null : `<Tabs> labels must be a list of strings: labels={["One", "Two"]}`
  }
  if (typeof attribute.value !== "string") return `<${component}> ${attribute.name} must be text in double quotes`
  return null
}

function collectComponent(node, found) {
  const { name, attributes } = node
  const line = lineOf(node)
  const allowed = COMPONENTS.get(name)
  if (!allowed) {
    found.problems.push(`line ${line}: component <${name ?? ""}> is not available`)
    return
  }
  for (const attribute of attributes) {
    const problem = findAttributeProblem(name, allowed, attribute)
    if (problem) found.problems.push(`line ${line}: ${problem}`)
  }
  for (const [key, isRequired] of Object.entries(allowed)) {
    if (isRequired && !attributes.some((attribute) => attribute.name === key)) {
      found.problems.push(`line ${line}: <${name}> needs the attribute "${key}"`)
    }
  }
  const values = attributes.filter((attribute) => typeof attribute.value === "string")
  found.components.push({
    name,
    line,
    attributes: Object.fromEntries(values.map((attribute) => [attribute.name, attribute.value])),
  })
}

function rejectExpression(node, found) {
  found.problems.push(
    `line ${lineOf(node)}: "{${node.value}}" is an expression. Put braces in inline code or in a code block`,
  )
}

function collectCode(node, found, ancestors) {
  const line = lineOf(node)
  if (node.lang === "mermaid") {
    found.problems.push(`line ${line}: Mermaid is not available. Draw the diagram with <Diagram name="..." />`)
    return
  }
  const isSolution = ancestors.some(({ name }) => name === "Solution")
  found.codeBlocks.push({ line, lang: node.lang, meta: node.meta, content: node.value, isSolution })
}

function checkHeading(node, found, ancestors) {
  if (ancestors.some(({ name }) => name === "More")) {
    found.problems.push(`line ${lineOf(node)}: a heading inside <More> is hidden from the table of contents`)
  }
}

const COLLECTORS = {
  heading: checkHeading,
  mdxjsEsm: (node, found) => found.problems.push(`line ${lineOf(node)}: import and export are not allowed`),
  mdxFlowExpression: rejectExpression,
  mdxTextExpression: rejectExpression,
  mdxJsxFlowElement: collectComponent,
  mdxJsxTextElement: collectComponent,
  code: collectCode,
  link: (node, found) => found.links.push({ line: lineOf(node), url: node.url }),
  definition: (node, found) => found.links.push({ line: lineOf(node), url: node.url }),
  image: (node, found) => found.images.push({ line: lineOf(node), src: node.url }),
}

function visit(node, action, ancestors = []) {
  action(node, ancestors)
  for (const child of node.children ?? []) visit(child, action, [...ancestors, node])
}

function remarkCollect(found) {
  return (tree) => visit(tree, (node, ancestors) => COLLECTORS[node.type]?.(node, found, ancestors))
}

function findPageHeading(node) {
  const level = /^h([1-6])$/.exec(node.tagName ?? "")?.[1]
  if (level) return { id: node.properties.id, level: Number(level) }
  const title = node.name === "Lab" && node.attributes.find((attribute) => attribute.name === "title")?.value
  return typeof title === "string" ? { id: labId(title), level: 3 } : null
}

function rehypeCollect(found) {
  return (tree) =>
    visit(tree, (node) => {
      const heading = findPageHeading(node)
      if (heading) found.headings.push(heading)
    })
}

export async function collectLessonNodes(body) {
  const found = { problems: [], components: [], codeBlocks: [], links: [], images: [], headings: [] }
  await compile(body, {
    remarkPlugins: [remarkGfm, [remarkCollect, found]],
    rehypePlugins: [rehypeSlug, [rehypeCollect, found]],
  })
  return found
}
