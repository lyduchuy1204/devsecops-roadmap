type JsxAttribute = {
  type: "mdxJsxAttribute"
  name: string
  value: string
}

type MdNode = {
  type: string
  lang?: string | null
  meta?: string | null
  value?: string
  children?: MdNode[]
  name?: string
  attributes?: JsxAttribute[]
}

export function remarkMermaid() {
  return (tree: MdNode) => {
    walk(tree)
  }
}

function walk(node: MdNode) {
  if (!node.children) return

  node.children = node.children.map((child) => {
    if (child.type === "code" && child.lang === "mermaid") {
      const attributes: JsxAttribute[] = [{ type: "mdxJsxAttribute", name: "chart", value: child.value ?? "" }]
      if (child.meta) {
        attributes.push({ type: "mdxJsxAttribute", name: "caption", value: child.meta })
      }
      return { type: "mdxJsxFlowElement", name: "Mermaid", attributes, children: [] }
    }
    walk(child)
    return child
  })
}
