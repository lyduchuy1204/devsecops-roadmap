export function focusHeading(element: HTMLElement | null) {
  if (!element) return
  element.focus({ preventScroll: true })
  element.scrollIntoView({ block: "start", behavior: "instant" })
}
