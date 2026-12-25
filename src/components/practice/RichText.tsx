type Props = {
  text: string
}

export function RichText({ text }: Props) {
  return text.split(/(`[^`]+`)/g).map((part, index) =>
    part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
      <code
        key={index}
        className="rounded border border-border bg-code-bg px-1 py-0.5 font-mono text-[0.85em] break-words"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    ),
  )
}
