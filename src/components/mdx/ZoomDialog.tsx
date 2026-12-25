"use client"

import clsx from "clsx"
import { Maximize2, Minus, Plus, X } from "lucide-react"
import { useRef, useState, type MouseEvent, type ReactNode } from "react"

export type ZoomLabels = {
  open: string
  close: string
  zoomIn: string
  zoomOut: string
}

type Props = {
  title: string
  labels: ZoomLabels
  canvas?: "surface" | "white"
  trigger?: "corner" | "inline"
  contentWidth?: number
  cover?: boolean
  children: ReactNode
}

const ZOOM_LEVELS = [1, 1.5, 2, 3]

const toolbarButton =
  "grid size-9 place-items-center rounded-lg border border-border bg-surface text-fg transition-colors hover:border-primary disabled:opacity-40"

export function ZoomDialog({
  title,
  labels,
  canvas = "surface",
  trigger = "corner",
  contentWidth = 0,
  cover = false,
  children,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const [level, setLevel] = useState(0)
  const zoom = ZOOM_LEVELS[level]

  function show() {
    setLevel(0)
    setOpen(true)
    dialogRef.current?.showModal()
  }

  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) event.currentTarget.close()
  }

  return (
    <>
      {cover ? (
        <button
          type="button"
          onClick={show}
          aria-label={labels.open}
          tabIndex={-1}
          aria-hidden="true"
          className="absolute inset-0 cursor-zoom-in"
        />
      ) : null}
      <button
        type="button"
        onClick={show}
        aria-label={labels.open}
        title={labels.open}
        className={clsx(
          "grid size-8 shrink-0 place-items-center rounded-lg border border-border text-muted transition-colors hover:border-primary hover:text-fg",
          trigger === "corner" ? "absolute top-2 right-2 bg-surface/90 shadow-sm backdrop-blur" : "bg-surface",
        )}
      >
        <Maximize2 className="size-4" />
      </button>

      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        onClick={closeOnBackdrop}
        aria-label={title}
        className="fixed inset-0 m-0 size-full max-h-none max-w-none bg-transparent p-0 text-fg backdrop:bg-black/75"
      >
        {open ? (
          <div className="mx-auto flex h-full w-full max-w-[110rem] flex-col p-3 sm:p-5">
            <div className="flex items-center gap-2 rounded-t-xl border border-border bg-bg-soft px-3 py-2">
              <p className="min-w-0 flex-1 truncate text-sm font-semibold">{title}</p>
              <button
                type="button"
                onClick={() => setLevel(level - 1)}
                disabled={level === 0}
                aria-label={labels.zoomOut}
                title={labels.zoomOut}
                className={toolbarButton}
              >
                <Minus className="size-4" />
              </button>
              <span className="w-12 text-center font-mono text-xs text-muted">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                onClick={() => setLevel(level + 1)}
                disabled={level === ZOOM_LEVELS.length - 1}
                aria-label={labels.zoomIn}
                title={labels.zoomIn}
                className={toolbarButton}
              >
                <Plus className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label={labels.close}
                title={labels.close}
                className={toolbarButton}
              >
                <X className="size-4" />
              </button>
            </div>
            <div
              className={clsx(
                "thin-scrollbar min-h-0 flex-1 overflow-auto rounded-b-xl border border-t-0 border-border",
                canvas === "white" ? "bg-white" : "bg-surface",
              )}
            >
              <div
                className="flex min-h-full items-center"
                style={{ width: `${zoom * 100}%`, minWidth: contentWidth * zoom }}
              >
                <div className="zoom-canvas w-full p-4 sm:p-6" data-fit={level === 0}>
                  {children}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  )
}
