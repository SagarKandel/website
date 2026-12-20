export interface OptimizedUpload {
  dataBase64: string
  contentType: string
  filename: string
}

const OPTIMIZABLE_RASTER = new Set(['image/jpeg', 'image/png', 'image/webp'])

/**
 * Downscale raster images on CMS upload and encode as WebP so portraits (<=800px)
 * and logos (<=128px) never ship multi-megabyte originals to visitors.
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

  const maxDim = folder === 'logos' ? 128 : 800
  const quality = folder === 'logos' ? 0.88 : 0.82

  try {
    const objectUrl = URL.createObjectURL(file)
    try {
      const img = await loadImage(objectUrl)
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1))
      const targetW = Math.max(1, Math.round((img.naturalWidth || maxDim) * scale))
      const targetH = Math.max(1, Math.round((img.naturalHeight || maxDim) * scale))

      const canvas = document.createElement('canvas')
      canvas.width = targetW
      canvas.height = targetH
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Canvas unavailable')
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, targetW, targetH)

      const webpDataUrl = canvas.toDataURL('image/webp', quality)
      if (webpDataUrl.startsWith('data:image/webp')) {
        const stem = file.name.replace(/\.[^.]+$/, '')
        return {
          dataBase64: webpDataUrl,
          contentType: 'image/webp',
          filename: `${stem}.webp`,
        }
      }
    } finally {
      URL.revokeObjectURL(objectUrl)
    }
  } catch {
    // Graceful fallback to original file if canvas decode fails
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
