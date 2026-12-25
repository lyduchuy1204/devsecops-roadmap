import { ZoomDialog, type ZoomLabels } from "@/components/mdx/ZoomDialog"

type Props = {
  src: string
  alt: string
  caption?: string
  source?: string
  sourceUrl?: string
  license?: string
  sourceLabel: string
  zoomLabels: ZoomLabels
}

export function Figure({
  src,
  alt,
  caption,
  source,
  sourceUrl,
  license = "CC BY 4.0",
  sourceLabel,
  zoomLabels,
}: Props) {
  return (
    <figure className="overflow-hidden rounded-xl border border-border">
      <div className="relative bg-white p-4 sm:p-6">
        <img src={src} alt={alt} loading="lazy" className="mx-auto max-h-[36rem] w-auto max-w-full" />
        <ZoomDialog title={caption ?? alt} labels={zoomLabels} canvas="white" cover>
          <img src={src} alt={alt} />
        </ZoomDialog>
      </div>
      {caption || source ? (
        <figcaption className="border-t border-border bg-bg-soft px-4 py-2.5 text-sm leading-6 text-muted">
          {caption ? <span className="font-medium text-fg">{caption}</span> : null}
          {source ? (
            <span className="block text-xs">
              {sourceLabel}:{" "}
              {sourceUrl ? (
                <a href={sourceUrl} target="_blank" rel="noopener noreferrer">
                  {source}
                </a>
              ) : (
                source
              )}
              {license ? ` · ${license}` : null}
            </span>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  )
}
