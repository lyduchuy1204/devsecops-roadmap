import type { ReactNode } from "react"

type Props = {
  label?: string
  title: string
  subtitle?: string
  children?: ReactNode
}

export function PageHeader({ label, title, subtitle, children }: Props) {
  return (
    <header className="border-b border-border bg-bg-soft">
      <div className="container-page py-10 sm:py-14">
        {label ? <p className="text-xs font-bold tracking-widest text-muted uppercase">{label}</p> : null}
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">{title}</h1>
        {subtitle ? <p className="mt-3 max-w-3xl text-lg leading-8 text-muted">{subtitle}</p> : null}
        {children}
      </div>
    </header>
  )
}
