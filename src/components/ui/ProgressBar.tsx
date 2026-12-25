type Props = {
  percent: number
  labelledBy: string
}

export function ProgressBar({ percent, labelledBy }: Props) {
  return (
    <div
      className="h-2 overflow-hidden rounded-full bg-bg-soft"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-labelledby={labelledBy}
    >
      <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${percent}%` }} />
    </div>
  )
}
