"use client"

import { useEffect, useId, useState, useSyncExternalStore } from "react"

import { ZoomDialog, type ZoomLabels } from "@/components/mdx/ZoomDialog"
import { readTheme, subscribeToTheme, type Theme } from "@/lib/theme"

const MIN_SCALE = 0.65

const themeVariables: Record<Theme, Record<string, string>> = {
  light: {
    background: "#ffffff",
    primaryColor: "#eeeefa",
    primaryTextColor: "#17183b",
    primaryBorderColor: "#2a2b86",
    secondaryColor: "#fff5dc",
    secondaryTextColor: "#17183b",
    secondaryBorderColor: "#fcaf16",
    tertiaryColor: "#f6f6fb",
    tertiaryTextColor: "#17183b",
    tertiaryBorderColor: "#c9cbe6",
    lineColor: "#5d5f80",
    textColor: "#17183b",
    mainBkg: "#eeeefa",
    nodeBorder: "#2a2b86",
    clusterBkg: "#f6f6fb",
    clusterBorder: "#c9cbe6",
    titleColor: "#17183b",
    edgeLabelBackground: "#ffffff",
    noteBkgColor: "#fff5dc",
    noteTextColor: "#17183b",
    noteBorderColor: "#fcaf16",
    actorBkg: "#eeeefa",
    actorBorder: "#2a2b86",
    actorTextColor: "#17183b",
    signalColor: "#5d5f80",
    signalTextColor: "#17183b",
    labelBoxBkgColor: "#eeeefa",
    labelBoxBorderColor: "#2a2b86",
    labelTextColor: "#17183b",
    activationBkgColor: "#fff5dc",
    activationBorderColor: "#fcaf16",
  },
  dark: {
    background: "#15163a",
    primaryColor: "#23256b",
    primaryTextColor: "#ecedf8",
    primaryBorderColor: "#7c7fe0",
    secondaryColor: "#3d3110",
    secondaryTextColor: "#ecedf8",
    secondaryBorderColor: "#fcaf16",
    tertiaryColor: "#11122c",
    tertiaryTextColor: "#ecedf8",
    tertiaryBorderColor: "#2b2d5c",
    lineColor: "#a5a7c8",
    textColor: "#ecedf8",
    mainBkg: "#23256b",
    nodeBorder: "#7c7fe0",
    clusterBkg: "#11122c",
    clusterBorder: "#3a3c78",
    titleColor: "#ecedf8",
    edgeLabelBackground: "#15163a",
    noteBkgColor: "#3d3110",
    noteTextColor: "#ecedf8",
    noteBorderColor: "#fcaf16",
    actorBkg: "#23256b",
    actorBorder: "#7c7fe0",
    actorTextColor: "#ecedf8",
    signalColor: "#a5a7c8",
    signalTextColor: "#ecedf8",
    labelBoxBkgColor: "#23256b",
    labelBoxBorderColor: "#7c7fe0",
    labelTextColor: "#ecedf8",
    activationBkgColor: "#3d3110",
    activationBorderColor: "#fcaf16",
  },
}

function readWidth(svg: string) {
  const viewBox = /viewBox="[-\d.]+ [-\d.]+ ([\d.]+) [\d.]+"/.exec(svg)
  return viewBox ? Number(viewBox[1]) : 0
}

type Props = {
  chart: string
  caption?: string
  loadingLabel: string
  errorLabel: string
  zoomLabels: ZoomLabels
}

type Diagram = {
  key: string
  svg?: string
  width?: number
}

export function Mermaid({ chart, caption, loadingLabel, errorLabel, zoomLabels }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "")
  const theme = useSyncExternalStore(subscribeToTheme, readTheme, () => "light" as Theme)
  const [diagram, setDiagram] = useState<Diagram | null>(null)
  const key = `${theme}:${chart}`

  useEffect(() => {
    let active = true

    async function draw() {
      try {
        const { default: mermaid } = await import("mermaid")
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "base",
          themeVariables: themeVariables[theme],
          fontFamily: getComputedStyle(document.body).fontFamily,
          flowchart: { curve: "basis", padding: 14, nodeSpacing: 36, rankSpacing: 44 },
          sequence: {
            useMaxWidth: true,
            mirrorActors: false,
            actorMargin: 28,
            width: 132,
            height: 48,
            messageMargin: 32,
            boxMargin: 8,
            diagramMarginX: 12,
            diagramMarginY: 12,
          },
        })
        const { svg } = await mermaid.render(`diagram-${id}-${theme}`, chart)
        if (active) setDiagram({ key, svg, width: readWidth(svg) })
      } catch (cause) {
        console.error("Mermaid render failed", cause)
        if (active) setDiagram({ key })
      }
    }

    void draw()
    return () => {
      active = false
    }
  }, [chart, theme, id, key])

  const current = diagram?.key === key ? diagram : null

  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="relative">
        <div className="mermaid-frame thin-scrollbar overflow-x-auto p-4 sm:p-6">
          {current?.svg ? (
            <div
              style={{ minWidth: Math.round((current.width ?? 0) * MIN_SCALE) }}
              dangerouslySetInnerHTML={{ __html: current.svg }}
            />
          ) : current ? (
            <div>
              <p className="text-sm font-semibold text-danger">{errorLabel}</p>
              <pre className="mt-2 overflow-x-auto font-mono text-xs text-muted">{chart}</pre>
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-muted">{loadingLabel}</p>
          )}
        </div>
        {current?.svg ? (
          <ZoomDialog title={caption ?? ""} labels={zoomLabels}>
            <div dangerouslySetInnerHTML={{ __html: current.svg }} />
          </ZoomDialog>
        ) : null}
      </div>
      {caption ? (
        <figcaption className="border-t border-border bg-bg-soft px-4 py-2.5 text-sm font-medium">{caption}</figcaption>
      ) : null}
    </figure>
  )
}
