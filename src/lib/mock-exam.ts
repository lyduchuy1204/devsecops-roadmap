export type MockTaskInfo = {
  number: number
  title: string
  domain: string
  points: number
  minutes: number
  cluster: string
  lessons: { title: string; href: string }[]
}

export type DomainScore = {
  domain: string
  earned: number
  total: number
  ratio: number
}

type Scores = Readonly<Record<string, number>>

const WEAK_RATIO = 0.66

export function parseResultCode(input: string, id: string, tasks: Pick<MockTaskInfo, "number" | "points">[]) {
  const code = /([a-z0-9-]+):((?:\d+=\d+,?)+)/.exec(input.replace(/\s+/g, ""))
  if (!code || code[1] !== id) return null

  const scores: Record<string, number> = {}
  for (const entry of code[2].split(",").filter(Boolean)) {
    const [number, earned] = entry.split("=").map(Number)
    const task = tasks.find((item) => item.number === number)
    if (!task || earned > task.points) return null
    scores[number] = earned
  }
  return scores
}

export function totalScore(scores: Scores): number {
  return Object.values(scores).reduce((sum, earned) => sum + earned, 0)
}

export function scoreDomains(tasks: MockTaskInfo[], scores: Scores): DomainScore[] {
  return [...new Set(tasks.map((task) => task.domain))].map((domain) => {
    const own = tasks.filter((task) => task.domain === domain)
    const total = own.reduce((sum, task) => sum + task.points, 0)
    const earned = own.reduce((sum, task) => sum + (scores[task.number] ?? 0), 0)
    return { domain, earned, total, ratio: total === 0 ? 0 : earned / total }
  })
}

export function lessonsToReview(tasks: MockTaskInfo[], scores: Scores) {
  const weak = tasks.filter((task) => (scores[task.number] ?? 0) < task.points * WEAK_RATIO)
  const lessons = new Map(weak.flatMap((task) => task.lessons).map((lesson) => [lesson.href, lesson]))
  return [...lessons.values()]
}

export function formatTime(milliseconds: number): string {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000))
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
  return parts.map((part) => String(part).padStart(2, "0")).join(":")
}
