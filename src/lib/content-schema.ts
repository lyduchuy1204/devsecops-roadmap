import { z } from "zod"

const localized = z.object({
  en: z.string().min(1),
  vi: z.string().min(1),
})

const link = z.object({
  title: z.string().min(1),
  url: z.url(),
})

export const trackSchema = z.object({
  id: z.string().min(1),
  title: localized,
  description: localized,
  version: z.string().optional(),
  officialDocs: z.array(link).default([]),
})

export const moduleSchema = z.object({
  title: localized,
  description: localized,
})

export const lessonMetaSchema = z.object({
  minutes: z.number().int().positive(),
  exams: z.array(z.string()).default([]),
  references: z.array(link).min(1),
})

export const frontmatterSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
})

export const questionSchema = z.object({
  question: localized,
  options: z.array(localized).min(2).max(6),
  answer: z.array(z.number().int().nonnegative()).min(1),
  explanation: localized,
})

export const quizSchema = z.array(questionSchema)

export const examSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  shortName: z.string().min(1),
  summary: localized,
  facts: z.object({
    durationMinutes: z.number().int().positive(),
    passingScore: z.number().positive(),
    format: localized,
    kubernetesVersion: z.string().optional(),
  }),
  links: z.array(link).min(1),
  domains: z.array(
    z.object({
      id: z.string().min(1),
      name: localized,
      weight: z.number().positive(),
      competencies: z.array(
        z.object({
          text: localized,
          lessons: z.array(z.string()).default([]),
        }),
      ),
    }),
  ),
})

export const roadmapSchema = z.object({
  stages: z.array(
    z.object({
      id: z.string().min(1),
      title: localized,
      description: localized,
      tracks: z.array(
        z.object({
          id: z.string().min(1),
          title: z.string().min(1),
          summary: localized,
          status: z.enum(["available", "planned"]),
          topics: z.array(z.string()).default([]),
        }),
      ),
    }),
  ),
})

export type TrackFile = z.infer<typeof trackSchema>
export type ModuleFile = z.infer<typeof moduleSchema>
export type LessonMeta = z.infer<typeof lessonMetaSchema>
export type Frontmatter = z.infer<typeof frontmatterSchema>
export type QuestionFile = z.infer<typeof questionSchema>
export type ExamFile = z.infer<typeof examSchema>
export type RoadmapFile = z.infer<typeof roadmapSchema>
