'use client'

import { useEffect, useRef, useState } from 'react'
import { Loader2, ZoomIn, ZoomOut } from 'lucide-react'

export default function PdfRenderer({ url }: { url: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [numPages, setNumPages] = useState<number>(0)
  const [scale, setScale] = useState<number>(1.25)
  const [loading, setLoading] = useState<boolean>(true)
  const [fallbackToEmbed, setFallbackToEmbed] = useState<boolean>(false)

  useEffect(() => {
    let cancelled = false
    let pdfDoc: any = null

    async function renderPdf() {
      setLoading(true)
      setFallbackToEmbed(false)
      try {
        const pdfjsLib = await import('pdfjs-dist')
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'

        const loadingTask = pdfjsLib.getDocument({ url, withCredentials: false })
        pdfDoc = await loadingTask.promise
        if (cancelled) return

        setNumPages(pdfDoc.numPages)
        const host = containerRef.current
        if (!host) return
        host.innerHTML = ''

        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        const maxWidth = Math.min(host.clientWidth || 860, 900)

        for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
          const page = await pdfDoc.getPage(pageNum)
          if (cancelled) return

          const baseViewport = page.getViewport({ scale: 1 })
          const fitScale = (maxWidth / baseViewport.width) * (scale / 1.25)
          const viewport = page.getViewport({ scale: fitScale })

          const wrapper = document.createElement('div')
          wrapper.className =
            'relative mx-auto overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-[0_10px_40px_-15px_rgba(0,0,0,0.12)]'
          wrapper.style.width = `${Math.floor(viewport.width)}px`
          wrapper.style.maxWidth = '100%'

          const canvas = document.createElement('canvas')
          const ctx = canvas.getContext('2d')
          canvas.width = Math.floor(viewport.width * dpr)
          canvas.height = Math.floor(viewport.height * dpr)
          canvas.style.width = '100%'
          canvas.style.height = 'auto'
          canvas.style.display = 'block'

          if (ctx) {
            ctx.scale(dpr, dpr)
            await page.render({ canvasContext: ctx, viewport }).promise
          }

          const badge = document.createElement('div')
          badge.className =
            'border-t border-white/10 bg-[#14181E] px-4 py-2 text-right font-mono text-xs text-[#A6B0BD]'
          badge.textContent = `Page ${pageNum} of ${pdfDoc.numPages}`

          wrapper.appendChild(canvas)
          wrapper.appendChild(badge)
          host.appendChild(wrapper)
        }
        if (!cancelled) setLoading(false)
      } catch {
        if (!cancelled) {
          setFallbackToEmbed(true)
          setLoading(false)
        }
      }
    }

    renderPdf()
    return () => {
      cancelled = true
      pdfDoc?.destroy?.()
    }
  }, [url, scale])

  if (fallbackToEmbed) {
    return (
      <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-line/12 bg-panel shadow-lg">
        <iframe
          src={url}
          title="Sagar Kandel Résumé PDF"
          className="h-[82vh] w-full"
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      {/* Zoom & page bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line/12 bg-panel px-4 py-2.5">
        <span className="font-mono text-xs text-ink-2">
          {loading ? 'Rendering PDF…' : `${numPages} ${numPages === 1 ? 'page' : 'pages'} · In-Site PDF Preview`}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setScale((s) => Math.max(0.85, Number((s - 0.15).toFixed(2))))}
            aria-label="Zoom out"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line/15 bg-bg text-ink-2 transition-colors hover:border-accent/50 hover:text-ink"
          >
            <ZoomOut size={15} />
          </button>
          <span className="w-12 text-center font-mono text-xs text-ink">
            {Math.round((scale / 1.25) * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setScale((s) => Math.min(1.85, Number((s + 0.15).toFixed(2))))}
            aria-label="Zoom in"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line/15 bg-bg text-ink-2 transition-colors hover:border-accent/50 hover:text-ink"
          >
            <ZoomIn size={15} />
          </button>
        </div>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center gap-3 py-24 text-sm text-ink-2">
          <Loader2 size={24} className="animate-spin text-accent" />
          <span>Rendering latest résumé PDF…</span>
        </div>
      )}

      <div ref={containerRef} className="space-y-6" />
    </div>
  )
}
