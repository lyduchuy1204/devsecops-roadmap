export type FontStyle = "label" | "detail" | "code"

const FIRST_CODE = 32

const labelWidths = [
  276, 278, 413, 711, 629, 860, 706, 220, 347, 348, 416, 590, 244, 385, 244, 371, 673, 381, 582, 582, 679, 584, 627,
  608, 652, 627, 244, 244, 590, 590, 590, 581, 1034, 749, 761, 718, 826, 670, 637, 772, 810, 319, 527, 729, 599, 955,
  810, 842, 726, 842, 731, 629, 602, 789, 729, 1144, 693, 661, 663, 350, 371, 350, 591, 500, 600, 607, 686, 581, 687,
  622, 369, 694, 685, 289, 295, 635, 289, 1053, 685, 645, 686, 686, 420, 515, 424, 681, 578, 919, 573, 578, 532, 370,
  303, 370, 590,
]

const detailWidths = [
  269, 268, 391, 703, 621, 843, 686, 210, 337, 338, 400, 582, 227, 383, 227, 352, 667, 370, 574, 572, 669, 574, 617,
  598, 644, 617, 227, 227, 582, 582, 582, 573, 1034, 732, 757, 713, 826, 670, 635, 772, 812, 310, 513, 719, 594, 955,
  812, 840, 722, 840, 727, 621, 587, 791, 712, 1126, 673, 647, 657, 333, 352, 333, 583, 500, 600, 598, 682, 571, 682,
  612, 353, 690, 681, 279, 284, 615, 279, 1057, 681, 635, 682, 682, 410, 501, 414, 677, 559, 899, 552, 559, 521, 351,
  299, 351, 582,
]

const CODE_WIDTH = 600
const FALLBACK_WIDTH = 760
const BALANCE_STEP = 4

const baseLetters: Record<string, string> = { đ: "d", Đ: "D", ơ: "o", Ơ: "O", ư: "u", Ư: "U" }

export const fontSizes: Record<FontStyle, number> = { label: 14, detail: 12, code: 11.5 }
export const lineHeights: Record<FontStyle, number> = { label: 18, detail: 16, code: 16 }

function characterWidth(character: string, widths: number[]) {
  const letter = baseLetters[character] ?? character
  return widths[letter.charCodeAt(0) - FIRST_CODE] ?? FALLBACK_WIDTH
}

export function measureText(text: string, style: FontStyle) {
  const letters = [...text.normalize("NFD").replace(/[̀-ͯ]/g, "")]
  const widths = style === "label" ? labelWidths : detailWidths
  const units =
    style === "code"
      ? letters.length * CODE_WIDTH
      : letters.reduce((total, letter) => total + characterWidth(letter, widths), 0)
  return (units * fontSizes[style]) / 1000
}

function splitWord(word: string, style: FontStyle, maxWidth: number) {
  if (measureText(word, style) <= maxWidth) return [word]
  return word.split(/(?<=\w[-/.])/)
}

function wrapParagraph(paragraph: string, style: FontStyle, maxWidth: number) {
  const lines: string[] = []
  let current = ""
  for (const word of paragraph.split(" ")) {
    splitWord(word, style, maxWidth).forEach((part, index) => {
      const separator = current && index === 0 ? " " : ""
      const candidate = `${current}${separator}${part}`
      if (current && measureText(candidate, style) > maxWidth) {
        lines.push(current)
        current = part
      } else {
        current = candidate
      }
    })
  }
  return [...lines, current]
}

function wrapEvenly(paragraph: string, style: FontStyle, maxWidth: number) {
  const lines = wrapParagraph(paragraph, style, maxWidth)
  if (lines.length === 1) return lines
  for (let width = maxWidth - BALANCE_STEP; width > maxWidth / 2; width -= BALANCE_STEP) {
    const narrower = wrapParagraph(paragraph, style, width)
    if (narrower.length > lines.length) break
    lines.splice(0, lines.length, ...narrower)
  }
  return lines
}

export function wrapText(text: string, style: FontStyle, maxWidth: number) {
  return text.split("\n").flatMap((paragraph) => wrapEvenly(paragraph, style, maxWidth))
}

export type TextLine = {
  text: string
  style: FontStyle
}

export function layoutText(text: string, style: "label" | "detail", maxWidth: number): TextLine[] {
  const code = /^`([^`]+)`$/.exec(text)
  const resolved: FontStyle = code ? "code" : style
  return wrapText(code ? code[1] : text, resolved, maxWidth).map((line) => ({ text: line, style: resolved }))
}

export function textHeight(lines: TextLine[]) {
  return lines.reduce((total, line) => total + lineHeights[line.style], 0)
}

export function textWidth(lines: TextLine[]) {
  return Math.max(0, ...lines.map((line) => measureText(line.text, line.style)))
}
