"use client"

import clsx from "clsx"
import { Check, Copy } from "lucide-react"
import { useRef, useState, type ComponentProps } from "react"

type Props = ComponentProps<"pre"> & {
  copyLabel: string
  copiedLabel: string
}

export function Pre({ copyLabel, copiedLabel, className, children, ...props }: Props) {
  const ref = useRef<HTMLPreElement>(null)
  const [copied, setCopied] = useState(false)
  const label = copied ? copiedLabel : copyLabel

  async function copy() {
    const text = ref.current?.textContent ?? ""
    try {
      await navigator.clipboard.writeText(text.replace(/\n$/, ""))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {}
  }

  return (
    <div className="group flex items-start">
      <pre {...props} ref={ref} tabIndex={0} className={clsx(className, "min-w-0 flex-1 -outline-offset-2")}>
        {children}
      </pre>
      <button
        type="button"
        onClick={copy}
        aria-label={label}
        title={label}
        className="m-2 grid size-10 shrink-0 place-items-center rounded-lg border border-border-control bg-surface text-muted transition-opacity hover:text-fg can-hover:opacity-0 can-hover:group-hover:opacity-100 can-hover:focus-visible:opacity-100"
      >
        {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
      </button>
    </div>
  )
}
