import clsx from "clsx"
import Link from "next/link"
import type { ReactNode } from "react"

type Variant = "primary" | "accent" | "outline" | "ghost"

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50"

const variants: Record<Variant, string> = {
  primary: "bg-primary text-primary-fg hover:opacity-90",
  accent: "bg-accent text-accent-fg hover:opacity-90",
  outline: "border border-border-control bg-surface text-fg hover:border-primary",
  ghost: "text-fg hover:bg-bg-soft",
}

export function buttonClass(variant: Variant = "primary", className?: string): string {
  return clsx(base, variants[variant], className)
}

type ButtonLinkProps = {
  href: string
  variant?: Variant
  className?: string
  children: ReactNode
}

export function ButtonLink({ href, variant = "primary", className, children }: ButtonLinkProps) {
  if (/^https?:\/\//.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={buttonClass(variant, className)}>
        {children}
      </a>
    )
  }
  return (
    <Link href={href} className={buttonClass(variant, className)}>
      {children}
    </Link>
  )
}
