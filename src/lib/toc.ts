import GithubSlugger, { slug } from "github-slugger"

export type TocItem = {
  id: string
  text: string
  level: 2 | 3
}

export type Section = {
  id: string
  heading: string
  text: string
}

export type SourceLine = {
  kind: "text" | "code" | "fence"
  content: string
  heading: { id: string; text: string; level: number } | null
}

const FENCE = /^\s*(`{3,}(?=[^`]*$)|~{3,})/
const HEADING = /^\s*(#{1,6})\s+(.+?)(?:\s+#+)?\s*$/
const LAB = /^\s*<Lab\s[^>]*?\btitle="([^"]+)"/
const LAB_LEVEL = 3

function plainText(markdown: string): string {
  return markdown
    .split(/(`[^`]+`)/)
    .map((part) =>
      part.startsWith("`")
        ? part.slice(1, -1)
        : part
            .replace(/<[^>]+>/g, " ")
            .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
            .replace(/[*~]/g, "")
            .replace(/(^|\W)_([^_]+)_(?=\W|$)/g, "$1$2"),
    )
    .join("")
    .trim()
}

function closesFence(line: string, fence: string): boolean {
  const marker = line.trim()
  return marker.startsWith(fence) && marker === fence[0].repeat(marker.length)
}

export function labId(title: string): string {
  return `lab-${slug(title)}`
}

export function scanLines(source: string): SourceLine[] {
  const slugger = new GithubSlugger()
  let openFence: string | null = null

  function findHeading(line: string): SourceLine["heading"] {
    const lab = LAB.exec(line)
    if (lab) return { id: labId(lab[1]), text: lab[1], level: LAB_LEVEL }

    const heading = HEADING.exec(line)
    if (!heading) return null
    const text = plainText(heading[2])
    return { id: slugger.slug(text), text, level: heading[1].length }
  }

  return source.split(/\r?\n/).map((content) => {
    if (openFence !== null) {
      if (!closesFence(content, openFence)) return { kind: "code", content, heading: null }
      openFence = null
      return { kind: "fence", content, heading: null }
    }
    openFence = FENCE.exec(content)?.[1] ?? null
    if (openFence !== null) return { kind: "fence", content, heading: null }
    return { kind: "text", content, heading: findHeading(content) }
  })
}

export function extractToc(source: string): TocItem[] {
  return scanLines(source).flatMap(({ heading }) => {
    if (heading?.level !== 2 && heading?.level !== 3) return []
    return [{ id: heading.id, text: heading.text, level: heading.level }]
  })
}

function searchableText({ kind, content, heading }: SourceLine): string {
  if (kind === "fence") return ""
  if (kind === "code") return content
  return heading?.text ?? plainText(content.replace(/^[#>|\-\s]+/, ""))
}

export function extractSections(source: string): Section[] {
  const sections: Section[] = [{ id: "", heading: "", text: "" }]

  for (const line of scanLines(source)) {
    if (line.heading?.level === 2) {
      sections.push({ id: line.heading.id, heading: line.heading.text, text: "" })
      continue
    }
    sections[sections.length - 1].text += ` ${searchableText(line)}`
  }

  return sections
    .map((section) => ({ ...section, text: section.text.replace(/\s+/g, " ").trim() }))
    .filter((section) => section.heading || section.text)
}
