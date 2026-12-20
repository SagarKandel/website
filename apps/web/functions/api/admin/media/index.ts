import type { PagesContext } from '../../../_lib/types'
import { ensureSchema, jsonResponse, mapMediaRow, newId } from '../../../_lib/db'

const VALID_FOLDERS = new Set(['logos', 'photos', 'documents', 'general'])

const MIME_TO_EXT: Record<string, string> = {
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/gif': 'gif',
  'image/svg+xml': 'svg',
  'image/x-icon': 'ico',
  'image/vnd.microsoft.icon': 'ico',
  'application/pdf': 'pdf',
}

const RASTER_MIMES = new Set([
  'image/webp',
  'image/avif',
  'image/png',
  'image/jpeg',
  'image/gif',
  'image/x-icon',
  'image/vnd.microsoft.icon',
])

const MAX_RASTER_BYTES = 200 * 1024 // 200 KB max for raster photos/logos
const MAX_SVG_BYTES = 256 * 1024 // 256 KB max for vector SVGs
const MAX_PDF_BYTES = 5 * 1024 * 1024 // 5 MB max for résumé PDFs

function sanitizeSvg(svg: string): string {
  return svg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')
}

function decodeBase64ToBytes(dataBase64: string): Uint8Array {
  const cleaned = dataBase64.includes(',') ? dataBase64.slice(dataBase64.indexOf(',') + 1) : dataBase64
  const binary = atob(cleaned.trim())
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const { request, env } = context
  if (!env.DB) return jsonResponse({ error: 'Database unavailable.' }, 503)

  await ensureSchema(env.DB)

  const url = new URL(request.url)
  const folder = (url.searchParams.get('folder') || '').toLowerCase()

  const res = VALID_FOLDERS.has(folder)
    ? await env.DB.prepare('SELECT * FROM media_assets WHERE folder = ? ORDER BY created_at DESC')
        .bind(folder)
        .all<Record<string, unknown>>()
    : await env.DB.prepare('SELECT * FROM media_assets ORDER BY created_at DESC').all<
        Record<string, unknown>
      >()

  return jsonResponse(res.results.map(mapMediaRow))
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context
  if (!env.DB || !env.MEDIA) {
    return jsonResponse({ error: 'D1 or R2 storage binding is missing.' }, 503)
  }

  await ensureSchema(env.DB)

  const reqContentType = request.headers.get('content-type') || ''
  let filename = 'upload'
  let contentType = ''
  let folder = 'general'
  let alt = ''
  let bytes: Uint8Array

  try {
    if (reqContentType.includes('multipart/form-data')) {
      const fd = await request.formData()
      const file = fd.get('file')
      if (!file || typeof file === 'string') {
        return jsonResponse({ error: 'Multipart upload requires a file field.' }, 400)
      }
      filename = String(fd.get('filename') || file.name || 'upload').trim()
      contentType = String(fd.get('contentType') || file.type || '').toLowerCase().trim()
      folder = String(fd.get('folder') || 'general').toLowerCase().trim()
      alt = String(fd.get('alt') || '').trim()
      bytes = new Uint8Array(await file.arrayBuffer())
    } else {
      const body = (await request.json()) as Record<string, unknown>
      const dataBase64 = String(body.dataBase64 || '')
      if (!dataBase64) {
        return jsonResponse({ error: 'Missing file payload (dataBase64).' }, 400)
      }
      filename = String(body.filename || 'upload').trim()
      contentType = String(body.contentType || '').toLowerCase().trim()
      folder = String(body.folder || 'general').toLowerCase().trim()
      alt = String(body.alt || '').trim()
      bytes = decodeBase64ToBytes(dataBase64)
    }
  } catch {
    return jsonResponse({ error: 'Unable to parse media upload payload.' }, 400)
  }

  const ext = MIME_TO_EXT[contentType]
  if (!ext) {
    return jsonResponse(
      { error: `Unsupported file type "${contentType || 'unknown'}". Allowed: WebP, AVIF, PNG, JPG, GIF, SVG, ICO, PDF.` },
      400
    )
  }

  if (!VALID_FOLDERS.has(folder)) {
    folder = contentType === 'application/pdf' ? 'documents' : 'general'
  }

  if (bytes.byteLength === 0) {
    return jsonResponse({ error: 'Uploaded file is empty.' }, 400)
  }

  // Enforce strict per-type size caps and content validation
  if (RASTER_MIMES.has(contentType)) {
    if (bytes.byteLength > MAX_RASTER_BYTES) {
      return jsonResponse(
        {
          error: `Image is ${(bytes.byteLength / 1024).toFixed(0)} KB — raster images must be <= 200 KB (convert to WebP/AVIF and resize before upload).`,
        },
        413
      )
    }
  } else if (contentType === 'image/svg+xml') {
    if (bytes.byteLength > MAX_SVG_BYTES) {
      return jsonResponse({ error: 'SVG exceeds 256 KB maximum.' }, 413)
    }
    const rawSvg = new TextDecoder().decode(bytes)
    if (!rawSvg.includes('<svg')) {
      return jsonResponse({ error: 'Invalid SVG markup.' }, 400)
    }
    bytes = new TextEncoder().encode(sanitizeSvg(rawSvg))
  } else if (contentType === 'application/pdf') {
    if (bytes.byteLength > MAX_PDF_BYTES) {
      return jsonResponse({ error: 'PDF exceeds 5 MB maximum.' }, 413)
    }
    const magic = new TextDecoder().decode(bytes.slice(0, 5))
    if (magic !== '%PDF-') {
      return jsonResponse({ error: 'Invalid PDF file header.' }, 400)
    }
  }

  const safeFilename = filename.replace(/[^\w.\- ()]/g, '_').slice(0, 140) || `asset.${ext}`
  const id = newId('med')
  const r2Key = `${folder}/${id}.${ext}`
  const publicUrl = `/media/${r2Key}`
  const now = new Date().toISOString()

  try {
    await env.MEDIA.put(r2Key, bytes, {
      httpMetadata: {
        contentType,
        cacheControl: 'public, max-age=31536000, immutable',
      },
      customMetadata: {
        id,
        filename: safeFilename,
        folder,
      },
    })

    await env.DB.prepare(
      `INSERT INTO media_assets (id, filename, alt, folder, content_type, size, r2_key, url, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(id, safeFilename, alt.slice(0, 300), folder, contentType, bytes.byteLength, r2Key, publicUrl, now)
      .run()

    const row = await env.DB.prepare('SELECT * FROM media_assets WHERE id = ?')
      .bind(id)
      .first<Record<string, unknown>>()

    return jsonResponse(
      row
        ? mapMediaRow(row)
        : {
            id,
            filename: safeFilename,
            alt,
            folder,
            contentType,
            size: bytes.byteLength,
            r2Key,
            url: publicUrl,
            createdAt: now,
          },
      201
    )
  } catch (err) {
    console.error('Failed to upload media to R2/D1:', err)
    return jsonResponse({ error: 'Failed to store uploaded media asset.' }, 500)
  }
}
