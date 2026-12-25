import GithubSlugger from "github-slugger"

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

const FENCE = /^(```|~~~)/
const HEADING = /^(#{2,3})\s+(.+?)\s*$/

function plainText(markdown: string): string {
  return markdown
    .split(/(`[^`]+`)/)
    .map((part) =>
      part.startsWith("`")
        ? part.slice(1, -1)
        : part
            .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
            .replace(/[*~]/g, "")
            .replace(/(^|\W)_([^_]+)_(?=\W|$)/g, "$1$2"),
    )
    .join("")
    .trim()
}

export function extractToc(source: string): TocItem[] {
  const slugger = new GithubSlugger()
  const items: TocItem[] = []
  let inFence = false

  for (const line of source.split(/\r?\n/)) {
    if (FENCE.test(line.trim())) {
      inFence = !inFence
      continue
    }
    if (inFence) continue

    const match = HEADING.exec(line)
    if (!match) continue

    const text = plainText(match[2])
    items.push({ id: slugger.slug(text), text, level: match[1].length === 2 ? 2 : 3 })
  }
  return items
}

export function extractSections(source: string): Section[] {
  const slugger = new GithubSlugger()
  const sections: Section[] = [{ id: "", heading: "", text: "" }]
  let inFence = false

  for (const line of source.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (FENCE.test(trimmed)) {
      inFence = !inFence
      continue
    }

    const match = inFence ? null : HEADING.exec(line)
    if (match) {
      const text = plainText(match[2])
      const id = slugger.slug(text)
      if (match[1].length === 2) {
        sections.push({ id, heading: text, text: "" })
        continue
      }
      sections[sections.length - 1].text += ` ${text}`
      continue
    }

    const cleaned = inFence ? trimmed : plainText(trimmed.replace(/<[^>]+>/g, " ").replace(/^[#>|\-\s]+/, ""))
    if (cleaned) sections[sections.length - 1].text += ` ${cleaned}`
  }

  return sections
    .map((section) => ({ ...section, text: section.text.replace(/\s+/g, " ").trim() }))
    .filter((section) => section.heading || section.text)
}
