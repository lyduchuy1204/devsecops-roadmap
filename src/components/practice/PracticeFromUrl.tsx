"use client"

import { useSearchParams } from "next/navigation"
import type { ComponentProps } from "react"

import { PracticeRunner } from "@/components/practice/PracticeRunner"

export function PracticeFromUrl(props: Omit<ComponentProps<typeof PracticeRunner>, "initialExam">) {
  const exam = useSearchParams().get("exam") ?? undefined
  return <PracticeRunner key={exam} {...props} initialExam={exam} />
}
