import clsx from "clsx"
import Link from "next/link"

import { CourseCover } from "@/components/course/CourseCover"

type Props = {
  label: string
  stages: { id: string; title: string; href: string; courseId: string }[]
  className?: string
}

export function StageMap({ label, stages, className }: Props) {
  const step = 100 / (stages.length + 1)
  const points = stages.map((_, index) => ({ x: step * (index + 1), y: index % 2 === 0 ? 68 : 16 }))
  const line = points
    .map(({ x, y }, index) => {
      if (index === 0) return `M${x} ${y}`
      const from = points[index - 1]
      const middle = (from.x + x) / 2
      return `C${middle} ${from.y} ${middle} ${y} ${x} ${y}`
    })
    .join("")

  return (
    <nav aria-label={label} className={clsx("relative aspect-[16/10]", className)}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true">
        <path d={line} fill="none" stroke="var(--gold)" strokeWidth={5} vectorEffect="non-scaling-stroke" />
      </svg>
      <ol>
        {stages.map((stage, index) => (
          <li
            key={stage.id}
            style={{ left: `${points[index].x}%`, top: `${points[index].y}%` }}
            className="absolute w-[31%] -translate-x-1/2"
          >
            <Link
              href={stage.href}
              className="group block -translate-y-[calc((100%-3rem)/2)] rounded-xl text-center text-xs leading-5 font-bold"
            >
              <CourseCover
                courseId={stage.courseId}
                className="w-full transition-transform group-hover:-translate-y-1"
              />
              <span className="block h-12">
                <span className="block bg-bg-soft pt-2 group-hover:underline">
                  {index + 1}. {stage.title}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  )
}
