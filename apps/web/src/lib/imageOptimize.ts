export interface OptimizedUpload {
  dataBase64: string
  contentType: string
  filename: string
}

const OPTIMIZABLE_RASTER = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
const MAX_RASTER_BYTES = 195 * 1024 // Stay safely under the 200 KB R2 upload cap

function estimateDataUrlBytes(dataUrl: string): number {
  const comma = dataUrl.indexOf(',')
  const b64 = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl
  return Math.floor((b64.length * 3) / 4)
}

/**
 * Resizes and encodes raster images to WebP (<= 200 KB) before upload to Cloudflare R2
 * so portraits (<= 800px) and logos (<= 128px) stay lightweight and fast for visitors.
 * SVGs, GIFs, ICOs, and PDFs are passed through untouched.
 */
export async function optimizeFileForCmsUpload(
  file: File,
  inferredMime: string,
  folder: 'logos' | 'photos' | 'documents' | 'general'
): Promise<OptimizedUpload> {
  if (!OPTIMIZABLE_RASTER.has(inferredMime) || typeof document === 'undefined') {
    const dataBase64 = await readAsDataUrl(file)
    return { dataBase64, contentType: inferredMime, filename: file.name }
  }

  const initialMaxDim = folder === 'logos' ? 128 : 800
  const dimSteps = folder === 'logos' ? [128, 96, 64] : [800, 640, 480]
  const qualitySteps = [0.84, 0.74, 0.64, 0.52, 0.42]

  try {
    const objectUrl = URL.createObjectURL(file)
    try {
      const img = await loadImage(objectUrl)
      const natW = img.naturalWidth || initialMaxDim
      const natH = img.naturalHeight || initialMaxDim
      const stem = file.name.replace(/\.[^.]+$/, '')

      let bestDataUrl = ''

      for (const maxDim of dimSteps) {
        const scale = Math.min(1, maxDim / Math.max(natW, natH))
        const targetW = Math.max(1, Math.round(natW * scale))
        const targetH = Math.max(1, Math.round(natH * scale))

        const canvas = document.createElement('canvas')
        canvas.width = targetW
        canvas.height = targetH
        const ctx = canvas.getContext('2d')
        if (!ctx) throw new Error('Canvas unavailable')
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(img, 0, 0, targetW, targetH)

        for (const q of qualitySteps) {
          const webpDataUrl = canvas.toDataURL('image/webp', q)
          if (!webpDataUrl.startsWith('data:image/webp')) break
          bestDataUrl = webpDataUrl
          if (estimateDataUrlBytes(webpDataUrl) <= MAX_RASTER_BYTES) {
            return {
              dataBase64: webpDataUrl,
              contentType: 'image/webp',
              filename: `${stem}.webp`,
            }
          }
        }
      }

      if (bestDataUrl) {
        return {
          dataBase64: bestDataUrl,
          contentType: 'image/webp',
          filename: `${stem}.webp`,
        }
      }
    } finally {
      URL.revokeObjectURL(objectUrl)
    }
  } catch {
    // Graceful fallback if browser canvas decoding fails
  }

  const dataBase64 = await readAsDataUrl(file)
  return { dataBase64, contentType: inferredMime, filename: file.name }
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsDataURL(file)
  })
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Failed to decode image'))
    img.src = src
  })
}
