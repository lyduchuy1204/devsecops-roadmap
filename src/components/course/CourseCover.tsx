import clsx from "clsx"

type Props = {
  courseId: string
  className?: string
}

export function CourseCover({ courseId, className }: Props) {
  return (
    <img
      src={`/images/courses/${courseId}.svg`}
      alt=""
      width={320}
      height={180}
      className={clsx("aspect-video rounded-xl border border-border object-cover", className)}
    />
  )
}
