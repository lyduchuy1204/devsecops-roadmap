"use client"

import { useState } from "react"

import { PracticeResult } from "@/components/practice/PracticeResult"
import { PracticeSession } from "@/components/practice/PracticeSession"
import { PracticeSetup, type LoadState } from "@/components/practice/PracticeSetup"
import type { SelectOption } from "@/components/ui/Select"
import type { Dictionary } from "@/lib/dictionary"
import type { Locale } from "@/lib/i18n"
import { loadJson } from "@/lib/load-json"
import { ALL, pickQuestions, SESSION_SIZES, type ModuleOption, type PracticeFilter } from "@/lib/practice"
import type { QuizItem } from "@/lib/quiz"

type Props = {
  locale: Locale
  exams: SelectOption[]
  modules: ModuleOption[]
  initialExam?: string
  labels: Dictionary["practice"]
  quizLabels: Dictionary["quiz"]
}

type Session = {
  items: QuizItem[]
  wrong: QuizItem[] | null
}

export function PracticeRunner({ locale, exams, modules, initialExam, labels, quizLabels }: Props) {
  const [filter, setFilter] = useState<PracticeFilter>({
    exam: exams.find((item) => item.value === initialExam)?.value ?? ALL,
    moduleId: ALL,
    size: SESSION_SIZES[0],
  })
  const [loadState, setLoadState] = useState<LoadState>("idle")
  const [session, setSession] = useState<Session | null>(null)

  async function start() {
    if (loadState === "loading") return
    setLoadState("loading")
    try {
      const questions = await loadJson<QuizItem[]>(`/${locale}/questions.json`)
      setSession({ items: pickQuestions(questions, filter), wrong: null })
      setLoadState("idle")
    } catch {
      setLoadState("error")
    }
  }

  if (!session) {
    return (
      <PracticeSetup
        exams={exams}
        modules={modules}
        filter={filter}
        loadState={loadState}
        labels={labels}
        onChange={setFilter}
        onStart={start}
      />
    )
  }

  const { items, wrong } = session
  if (!wrong) {
    return (
      <PracticeSession
        items={items}
        labels={quizLabels}
        onFinish={(missed) => setSession({ items, wrong: missed })}
        onExit={() => setSession(null)}
      />
    )
  }

  return (
    <PracticeResult
      total={items.length}
      wrong={wrong}
      labels={labels}
      quizLabels={quizLabels}
      onRetry={() => setSession({ items: wrong, wrong: null })}
      onRestart={() => setSession(null)}
    />
  )
}
