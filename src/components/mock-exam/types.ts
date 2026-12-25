import type { Dictionary } from "@/lib/dictionary"
import type { MockTaskInfo } from "@/lib/mock-exam"

export type MockExamInfo = {
  id: string
  examId: string
  mockId: string
  title: string
  durationMinutes: number
  passingScore: number
  tasks: MockTaskInfo[]
}

export type MockLabels = {
  mock: Dictionary["mock"]
  lesson: Pick<Dictionary["lesson"], "copy" | "copied">
}
