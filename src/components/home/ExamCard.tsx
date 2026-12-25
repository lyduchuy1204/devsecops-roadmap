import { ArrowRight, Clock, ListChecks, SquareTerminal } from "lucide-react"
import Link from "next/link"

type Props = {
  href: string
  shortName: string
  name: string
  rules: string
  mocks: string | null
  questions: string
  action: string
}

export function ExamCard({ href, shortName, name, rules, mocks, questions, action }: Props) {
  const facts = [
    { icon: Clock, text: rules },
    { icon: SquareTerminal, text: mocks },
    { icon: ListChecks, text: questions },
  ]

  return (
    <Link
      href={href}
      className="group flex h-full flex-col rounded-2xl border border-white/20 bg-white/[0.07] p-6 transition-colors hover:border-gold"
    >
      <h3>
        <span className="block font-mono text-3xl font-bold text-gold">{shortName}</span>
        <span className="mt-1.5 block font-bold">{name}</span>
      </h3>
      <ul className="mt-5 mb-6 space-y-2 text-sm text-white/85">
        {facts.map(({ icon: Icon, text }) =>
          text ? (
            <li key={text} className="flex items-center gap-2.5">
              <Icon className="size-4 shrink-0 text-gold" />
              {text}
            </li>
          ) : null,
        )}
      </ul>
      <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-bold group-hover:underline">
        {action}
        <ArrowRight className="size-4" />
      </span>
    </Link>
  )
}
