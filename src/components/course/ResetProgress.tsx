"use client"

import { useRef, useState } from "react"

import type { Dictionary } from "@/lib/dictionary"

type Props = {
  labels: Pick<Dictionary["course"], "reset" | "resetQuestion" | "resetConfirm" | "resetCancel">
  onConfirm: () => void
}

export function ResetProgress({ labels, onConfirm }: Props) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [asking, setAsking] = useState(false)

  function cancel() {
    setAsking(false)
    triggerRef.current?.focus()
  }

  return (
    <div className="mt-2">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={asking}
        onClick={() => setAsking(!asking)}
        className="h-10 w-full rounded-lg text-xs font-semibold text-muted underline-offset-2 hover:underline"
      >
        {labels.reset}
      </button>
      {asking ? (
        <div className="mt-1 rounded-xl bg-danger-soft p-3 text-sm">
          <p className="leading-6 font-semibold">{labels.resetQuestion}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onConfirm}
              className="h-10 rounded-lg bg-danger px-3 font-semibold text-bg hover:opacity-90"
            >
              {labels.resetConfirm}
            </button>
            <button
              type="button"
              onClick={cancel}
              className="h-10 rounded-lg border border-border-control bg-surface px-3 font-semibold hover:border-primary"
            >
              {labels.resetCancel}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
