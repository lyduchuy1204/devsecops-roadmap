import "server-only"

import { getExams, getRoadmap, getTrack, getTrackQuestions, type Track } from "@/lib/content"
import type { Localized } from "@/lib/i18n"

export type Course = {
  id: string
  title: Localized
  summary: Localized
  topics: string[]
  exams: string[]
  track: Track | null
}

export type Stage = {
  id: string
  title: Localized
  description: Localized
  courses: Course[]
}

export function getStages(): Stage[] {
  const exams = getExams()
  return getRoadmap().stages.map((stage) => ({
    id: stage.id,
    title: stage.title,
    description: stage.description,
    courses: stage.tracks.map(({ id, title, summary, topics, status }) => {
      const track = status === "available" ? getTrack(id) : null
      return {
        id,
        title: track?.title ?? { en: title, vi: title },
        summary,
        topics,
        exams: exams.filter((exam) => exam.trackId === id).map((exam) => exam.id),
        track,
      }
    }),
  }))
}

export function getOpenTracks(): Track[] {
  return getStages()
    .flatMap((stage) => stage.courses)
    .flatMap((course) => course.track ?? [])
}

export function countQuestions(tracks: Track[], exam?: string): number {
  return tracks.flatMap(getTrackQuestions).filter((question) => !exam || question.exams.includes(exam)).length
}

export function courseHours(track: Track): number {
  return Math.max(1, Math.round(track.minutes / 60))
}
