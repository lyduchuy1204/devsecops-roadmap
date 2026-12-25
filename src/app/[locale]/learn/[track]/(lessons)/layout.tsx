import { notFound } from "next/navigation"

import { CourseSidebar } from "@/components/lesson/CourseSidebar"
import { getTrack, lessonPath } from "@/lib/content"
import { getDictionary } from "@/lib/dictionary"
import { isLocale } from "@/lib/i18n"

export default async function LessonsLayout({ children, params }: LayoutProps<"/[locale]/learn/[track]">) {
  const { locale, track: trackId } = await params
  const track = getTrack(trackId)
  if (!isLocale(locale) || !track) notFound()

  const dict = getDictionary(locale)
  const modules = track.modules.map((courseModule) => ({
    number: courseModule.number,
    title: courseModule.title[locale],
    lessons: courseModule.lessons.map((lesson) => ({
      id: lesson.id,
      href: `/${locale}${lessonPath(lesson)}`,
      title: lesson.title[locale],
    })),
  }))

  return (
    <div className="container-wide lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8 xl:gap-10">
      <CourseSidebar
        title={track.title[locale]}
        href={`/${locale}/learn/${track.id}`}
        modules={modules}
        menuLabel={dict.lesson.courseMenu}
        completedLabel={dict.lesson.completed}
      />
      {children}
    </div>
  )
}
