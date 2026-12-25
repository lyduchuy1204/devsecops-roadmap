const headingLevels = ({ headings }) => headings.map(({ level }) => level).join(",")
const componentNames = ({ components }) => components.map(({ name }) => name).join(",")
const imageSources = ({ components, images }) =>
  [...components.map(({ attributes }) => attributes.src), ...images.map(({ src }) => src)].filter(Boolean).join("|")

function withoutComments(code) {
  return code
    .split("\n")
    .map((line) => line.replace(/\s+#\s.*$/, "").trimEnd())
    .filter((line) => !/^\s*(#|\/\/)/.test(line))
    .join("\n")
}

function findCodeProblems(first, second) {
  const [blocks, otherBlocks] = [first.found.codeBlocks, second.found.codeBlocks]
  if (blocks.length !== otherBlocks.length) {
    return [`${first.file} has ${blocks.length} code blocks, ${second.file} has ${otherBlocks.length}`]
  }
  return blocks.flatMap(({ line, content }, index) => {
    const other = otherBlocks[index]
    if (withoutComments(content) === withoutComments(other.content)) return []
    return [
      `code block ${index + 1} is different in ${first.file} (line ${line}) and ${second.file} (line ${other.line}). Only comments may differ`,
    ]
  })
}

export function findParityProblems(first, second) {
  const files = `${first.file} and ${second.file}`
  const comparisons = [
    [headingLevels, `${files} do not have the same heading structure`],
    [componentNames, `${files} do not use the same components in the same order`],
    [imageSources, `${files} do not use the same images`],
  ]
  return [
    ...comparisons.flatMap(([read, message]) => (read(first.found) === read(second.found) ? [] : [message])),
    ...findCodeProblems(first, second),
  ]
}
