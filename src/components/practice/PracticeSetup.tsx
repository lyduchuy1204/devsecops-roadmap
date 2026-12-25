import clsx from "clsx"

import { buttonClass } from "@/components/ui/Button"
import { Select, type SelectOption } from "@/components/ui/Select"
import type { Dictionary } from "@/lib/dictionary"
import { format } from "@/lib/format"
import { ALL, matchingCount, SESSION_SIZES, type ModuleOption, type PracticeFilter } from "@/lib/practice"

export type LoadState = "idle" | "loading" | "error"

type Props = {
  exams: SelectOption[]
  modules: ModuleOption[]
  filter: PracticeFilter
  loadState: LoadState
  labels: Dictionary["practice"]
  onChange: (filter: PracticeFilter) => void
  onStart: () => void
}

export function PracticeSetup({ exams, modules, filter, loadState, labels, onChange, onStart }: Props) {
  const matching = matchingCount(modules, filter)
  const messages: Record<LoadState, string> = {
    idle: matching === 0 ? labels.empty : format(labels.available, { count: matching }),
    loading: labels.loading,
    error: labels.error,
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label={labels.exam}
          value={filter.exam}
          onChange={(exam) => onChange({ ...filter, exam })}
          options={[{ value: ALL, label: labels.all }, ...exams]}
        />
        <Select
          label={labels.module}
          value={filter.moduleId}
          onChange={(moduleId) => onChange({ ...filter, moduleId })}
          options={[{ value: ALL, label: labels.all }, ...modules]}
        />
      </div>

      <fieldset className="mt-5">
        <legend className="text-sm font-semibold">{labels.count}</legend>
        <div className="mt-1.5 flex gap-2">
          {SESSION_SIZES.map((size) => (
            <button
              key={size}
              type="button"
              aria-pressed={filter.size === size}
              onClick={() => onChange({ ...filter, size })}
              className={clsx(
                "h-11 min-w-14 rounded-lg border px-3 text-sm font-semibold",
                filter.size === size
                  ? "border-primary bg-primary text-primary-fg"
                  : "border-border-control hover:border-primary",
              )}
            >
              {size}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={onStart}
          disabled={matching === 0}
          aria-busy={loadState === "loading"}
          className={buttonClass("primary")}
        >
          {labels.start}
        </button>
        <p
          role="status"
          className={clsx("text-sm", loadState === "error" ? "font-semibold text-danger" : "text-muted")}
        >
          {messages[loadState]}
        </p>
      </div>
    </div>
  )
}
