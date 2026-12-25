export type Theme = "light" | "dark"

const STORAGE_KEY = "theme"
const CHANGE_EVENT = "themechange"

export const themeScript = `(() => {
  const root = document.documentElement
  const systemTheme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
  try {
    const stored = localStorage.getItem("${STORAGE_KEY}")
    root.dataset.theme = stored === "light" || stored === "dark" ? stored : systemTheme
  } catch {
    root.dataset.theme = systemTheme
  }
})()`

function isTheme(value: string | null): value is Theme {
  return value === "light" || value === "dark"
}

function readSystemTheme(): Theme {
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

function readStoredTheme(): Theme | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return isTheme(stored) ? stored : null
  } catch {
    return null
  }
}

export function readTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light"
}

export function restoreTheme() {
  document.documentElement.dataset.theme = readStoredTheme() ?? readSystemTheme()
}

export function toggleTheme() {
  const next: Theme = readTheme() === "dark" ? "light" : "dark"
  document.documentElement.dataset.theme = next
  window.dispatchEvent(new Event(CHANGE_EVENT))
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    return
  }
}

export function subscribeToTheme(listener: () => void) {
  window.addEventListener(CHANGE_EVENT, listener)
  return () => window.removeEventListener(CHANGE_EVENT, listener)
}
