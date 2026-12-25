import type { Dictionary } from "@/lib/dictionary"

type Props = {
  labels: Pick<Dictionary["search"], "navigate" | "select" | "escape">
}

export function SearchHints({ labels }: Props) {
  const hints = [
    { keys: "↑ ↓", text: labels.navigate },
    { keys: "Enter", text: labels.select },
    { keys: "Esc", text: labels.escape },
  ]

  return (
    <p className="hidden items-center gap-4 border-t border-border px-4 py-2.5 text-xs text-muted sm:flex">
      {hints.map((hint) => (
        <span key={hint.keys}>
          <kbd className="font-mono font-semibold">{hint.keys}</kbd> {hint.text}
        </span>
      ))}
    </p>
  )
}
