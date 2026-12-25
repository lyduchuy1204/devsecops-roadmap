"use client"

import { Check, Copy } from "lucide-react"
import { useRef, useState, type ComponentProps } from "react"

type Props = ComponentProps<"pre"> & {
  copyLabel: string
  copiedLabel: string
}

export function Pre({ copyLabel, copiedLabel, children, ...props }: Props) {
  const ref = useRef<HTMLPreElement>(null)
  const [copied, setCopied] = useState(false)

  async function copy() {
    const text = ref.current?.textContent ?? ""
    try {
      await navigator.clipboard.writeText(text.replace(/\n$/, ""))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {}
  }

  return (
    <div className="group relative">
      <pre ref={ref} {...props} tabIndex={0}>
        {children}
      </pre>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? copiedLabel : copyLabel}
        title={copied ? copiedLabel : copyLabel}
        className="absolute top-2 right-2 grid size-8 place-items-center rounded-lg border border-border bg-surface text-muted opacity-0 transition-opacity group-hover:opacity-100 hover:text-fg focus-visible:opacity-100"
      >
        {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
      </button>
    </div>
  )
}
