import { Play, SquareTerminal } from "lucide-react"

import { CommandLine } from "@/components/mock-exam/CommandLine"
import type { MockExamInfo, MockLabels } from "@/components/mock-exam/types"
import { buttonClass, ButtonLink } from "@/components/ui/Button"
import { siteConfig } from "@/config/site"
import { format } from "@/lib/format"

type Props = {
  mock: MockExamInfo
  labels: MockLabels
  onStart: (mode: "exam" | "practice") => void
}

export function MockExamIntro({ mock, labels, onStart }: Props) {
  const text = labels.mock
  const domains = [...new Set(mock.tasks.map((task) => task.domain))].map((domain) => ({
    domain,
    points: mock.tasks.filter((task) => task.domain === domain).reduce((sum, task) => sum + task.points, 0),
  }))

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_19rem]">
      <ol className="space-y-8">
        <li>
          <h2 className="text-xl font-extrabold tracking-tight">{text.labTitle}</h2>
          <p className="mt-2 leading-7 text-muted">{text.labText}</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-border bg-surface p-5">
              <h3 className="font-bold">{text.cloudTitle}</h3>
              <p className="mt-1.5 text-sm leading-6 text-muted">{text.cloudText}</p>
              <ButtonLink
                href={`https://codespaces.new/${siteConfig.repoUrl.replace("https://github.com/", "")}?quickstart=1`}
                variant="outline"
                className="mt-4"
              >
                <SquareTerminal className="size-4" />
                {text.cloudAction}
              </ButtonLink>
            </div>
            <div className="rounded-2xl border border-border bg-surface p-5">
              <h3 className="font-bold">{text.localTitle}</h3>
              <p className="mt-1.5 text-sm leading-6 text-muted">{text.localText}</p>
              <ButtonLink
                href={`${siteConfig.repoUrl}/blob/${siteConfig.repoBranch}/labs/${text.setupFile}`}
                variant="outline"
                className="mt-4"
              >
                {text.localAction}
              </ButtonLink>
            </div>
          </div>
          <p className="mt-5 text-sm leading-6 font-semibold">{text.startLab}</p>
          <div className="mt-2">
            <CommandLine command={`labs/exam.sh start ${mock.examId} ${mock.mockId}`} labels={labels.lesson} />
          </div>
        </li>
        <li>
          <h2 className="text-xl font-extrabold tracking-tight">{text.solveTitle}</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-7 text-muted">
            {text.rules.map((rule) => (
              <li key={rule}>{format(rule, { minutes: mock.durationMinutes })}</li>
            ))}
          </ul>
        </li>
        <li>
          <h2 className="text-xl font-extrabold tracking-tight">{text.checkTitle}</h2>
          <p className="mt-2 leading-7 text-muted">{text.checkText}</p>
        </li>
      </ol>

      <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-2xl border border-border bg-surface p-5">
          <button type="button" onClick={() => onStart("exam")} className={buttonClass("primary", "w-full")}>
            <Play className="size-4" />
            {format(text.startExam, { minutes: mock.durationMinutes })}
          </button>
          <button type="button" onClick={() => onStart("practice")} className={buttonClass("outline", "mt-3 w-full")}>
            {text.startPractice}
          </button>
          <p className="mt-3 text-xs leading-5 text-muted">{text.practiceHint}</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="text-sm font-bold">{text.weights}</h2>
          <dl className="mt-3 space-y-2.5 text-sm">
            {domains.map(({ domain, points }) => (
              <div key={domain} className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">{domain}</dt>
                <dd className="font-bold">{points}</dd>
              </div>
            ))}
          </dl>
        </div>
      </aside>
    </div>
  )
}
