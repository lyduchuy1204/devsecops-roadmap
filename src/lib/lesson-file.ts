import matter from "gray-matter"

function refuseCode(): never {
  throw new Error("frontmatter must be YAML, not JavaScript")
}

export function parseLessonFile(text: string) {
  const { data, content } = matter(text, { engines: { javascript: refuseCode } })
  return { data, content }
}
