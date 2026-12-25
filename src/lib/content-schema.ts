import { z } from "zod"

const MIN_QUESTIONS = 3
const TOTAL_WEIGHT = 100

const text = z.string().regex(/\S/, "must not be empty")

const localized = z.strictObject({
  en: text,
  vi: text,
})

const link = z.strictObject({
  title: text,
  url: z.url({ protocol: /^https$/, error: "must be a URL that starts with https://" }),
})

export const trackSchema = z.strictObject({
  id: text,
  title: localized,
  description: localized,
  version: text.optional(),
  officialDocs: z.array(link).default([]),
})

export const moduleSchema = z.strictObject({
  title: localized,
  description: localized,
})

export const lessonMetaSchema = z.strictObject({
  minutes: z.number().int().positive(),
  exams: z.array(z.string()),
  references: z.array(link).min(1, "needs at least one official documentation link"),
})

export const frontmatterSchema = z.strictObject({
  title: text,
  description: text,
})

export const questionSchema = z
  .strictObject({
    question: localized,
    options: z.array(localized).min(2).max(6),
    answer: z.array(z.number().int().nonnegative()).min(1),
    explanation: localized,
  })
  .superRefine(({ options, answer }, context) => {
    const report = (message: string) => context.addIssue({ code: "custom", path: ["answer"], message })
    if (new Set(answer).size !== answer.length) report("has an index that is repeated")
    if (answer.some((index) => index >= options.length)) report("has an index that is out of range")
    if (new Set(answer).size === options.length) report("marks all options as correct")
  })

export const quizSchema = z.array(questionSchema).min(MIN_QUESTIONS, `needs at least ${MIN_QUESTIONS} questions`)

const domainSchema = z.strictObject({
  id: text,
  name: localized,
  weight: z.number().positive(),
  competencies: z.array(
    z.strictObject({
      text: localized,
      lessons: z.array(z.string()).default([]),
    }),
  ),
})

export const examSchema = z.strictObject({
  id: text,
  name: text,
  shortName: text,
  summary: localized,
  facts: z.strictObject({
    durationMinutes: z.number().int().positive(),
    passingScore: z.number().positive(),
    format: localized,
    kubernetesVersion: text.optional(),
  }),
  links: z.array(link).min(1),
  guides: z.array(text).default([]),
  domains: z.array(domainSchema).superRefine((domains, context) => {
    const total = domains.reduce((sum, domain) => sum + domain.weight, 0)
    if (total !== TOTAL_WEIGHT) {
      context.addIssue({ code: "custom", message: `domain weights add up to ${total}, not ${TOTAL_WEIGHT}` })
    }
  }),
})

export const mockExamSchema = z.strictObject({
  title: localized,
  description: localized,
})

export const mockTaskSchema = z.strictObject({
  cluster: text,
  domain: text,
  points: z.number().int().positive(),
  minutes: z.number().int().positive(),
  lessons: z.array(text).min(1, "needs at least one lesson to review"),
})

export const taskFrontmatterSchema = z.strictObject({ title: text })

export const roadmapSchema = z.strictObject({
  stages: z.array(
    z.strictObject({
      id: text,
      title: localized,
      description: localized,
      tracks: z.array(
        z.strictObject({
          id: text,
          title: text,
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
export type MockExamFile = z.infer<typeof mockExamSchema>
export type MockTaskFile = z.infer<typeof mockTaskSchema>
export type RoadmapFile = z.infer<typeof roadmapSchema>
