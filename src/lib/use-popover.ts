"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef, useState, type ToggleEvent } from "react"

export function usePopover() {
  const panelRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  function close() {
    panelRef.current?.hidePopover()
  }

  function onToggle(event: ToggleEvent<HTMLDivElement>) {
    setOpen(event.newState === "open")
  }

  useEffect(close, [pathname])

  return { panelRef, open, close, onToggle }
}
