const MIN_TERM_LENGTH = 2
const PLURAL = /^(\p{L}{2,}[^s\P{L}])s$/u

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
}

export function splitTerms(text: string): string[] {
  return normalizeText(text)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((term) => term.length >= MIN_TERM_LENGTH)
    .map((term) => term.replace(PLURAL, "$1"))
}
