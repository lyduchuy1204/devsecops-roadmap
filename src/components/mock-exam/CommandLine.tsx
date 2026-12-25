import { Pre } from "@/components/mdx/CodeBlock"

type Props = {
  command: string
  labels: { copy: string; copied: string }
}

export function CommandLine({ command, labels }: Props) {
  return (
    <div className="command-line overflow-hidden rounded-xl border border-border bg-code-bg">
      <Pre copyLabel={labels.copy} copiedLabel={labels.copied}>
        <code>{command}</code>
      </Pre>
    </div>
  )
}
