'use client'

import { useMemo, useRef, useState } from 'react'
import {
  Check,
  Copy,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { MediaAssetItem } from '@/lib/content'
import { BrandLogo } from '@/components/ui/BrandLogo'

export type MediaFolder = 'logos' | 'photos' | 'documents' | 'general'

const FOLDERS: { id: 'all' | MediaFolder; label: string }[] = [
  { id: 'all', label: 'All Media' },
  { id: 'logos', label: 'Logos' },
  { id: 'photos', label: 'Photos' },
  { id: 'documents', label: 'Documents' },
  { id: 'general', label: 'General' },
]

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function isImageMime(contentType: string): boolean {
  return contentType.startsWith('image/')
}

export function inferMimeType(file: File): string {
  if (file.type) return file.type
  const lower = file.name.toLowerCase()
  if (lower.endsWith('.svg')) return 'image/svg+xml'
  if (lower.endsWith('.png')) return 'image/png'
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg'
  if (lower.endsWith('.webp')) return 'image/webp'
  if (lower.endsWith('.gif')) return 'image/gif'
  if (lower.endsWith('.ico')) return 'image/x-icon'
  if (lower.endsWith('.pdf')) return 'application/pdf'
  return 'application/octet-stream'
}

export function MediaLibraryView({
  items,
  onUpload,
  onUpdate,
  onDelete,
  onAssignSetting,
}: {
  items: MediaAssetItem[]
  onUpload: (files: FileList | File[], folder: MediaFolder) => Promise<MediaAssetItem[]>
  onUpdate: (
    id: string,
    patch: { filename?: string; alt?: string; folder?: MediaFolder }
  ) => Promise<boolean>
  onDelete: (id: string) => Promise<boolean>
  onAssignSetting: (key: 'brand_logo_url' | 'profile_photo_url' | 'resume_url', url: string) => Promise<void>
}) {
  const [folderFilter, setFolderFilter] = useState<'all' | MediaFolder>('all')
  const [uploadFolder, setUploadFolder] = useState<MediaFolder>('logos')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(items[0]?.id ?? null)
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [copied, setCopied] = useState(false)

  // Editable attachment details for currently selected asset
  const selected = useMemo(
    () => items.find((m) => m.id === selectedId) ?? items[0] ?? null,
    [items, selectedId]
  )
  const [editFilename, setEditFilename] = useState('')
  const [editAlt, setEditAlt] = useState('')
  const [editFolder, setEditFolder] = useState<MediaFolder>('general')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [savingMeta, setSavingMeta] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const syncSelection = (item: MediaAssetItem | null) => {
    setSelectedId(item?.id ?? null)
    if (item) {
      setEditingId(item.id)
      setEditFilename(item.filename)
      setEditAlt(item.alt)
      setEditFolder(item.folder)
    } else {
      setEditingId(null)
    }
  }

  // Keep inspector inputs synced if selected item changed externally
  if (selected && editingId !== selected.id) {
    setEditingId(selected.id)
    setEditFilename(selected.filename)
    setEditAlt(selected.alt)
    setEditFolder(selected.folder)
  }

  const folderCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: items.length,
      logos: 0,
      photos: 0,
      documents: 0,
      general: 0,
    }
    for (const item of items) {
      counts[item.folder] = (counts[item.folder] || 0) + 1
    }
    return counts
  }, [items])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      if (folderFilter !== 'all' && item.folder !== folderFilter) return false
      if (
        q &&
        !item.filename.toLowerCase().includes(q) &&
        !(item.alt || '').toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [items, folderFilter, query])

  const handleFiles = async (files: FileList | File[] | null) => {
    if (!files || files.length === 0) return
    setUploading(true)
    try {
      const created = await onUpload(files, uploadFolder)
      if (created.length > 0) {
        syncSelection(created[0])
      }
    } finally {
      setUploading(false)
    }
  }

  const copyUrl = (url: string) => {
    navigator.clipboard?.writeText(url).then(() => {
      setCopied(true)
      toast.success('Asset URL copied')
      setTimeout(() => setCopied(false), 1600)
    })
  }

  return (
    <div className="space-y-6">
      {/* Header + Drag-and-Drop Uploader */}
      <div className="infra-panel rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
              WordPress-Style Media Library
            </p>
            <h2 className="display mt-1 text-xl font-semibold text-ink">
              Manage logos, photos & PDFs in one place.
            </h2>
            <p className="mt-1 text-xs text-muted">
              Upload once, then reuse across your Personal Brand Icon, Experience companies, Certifications, Education, Projects, and Résumé.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={uploadFolder}
              onChange={(e) => setUploadFolder(e.target.value as MediaFolder)}
              aria-label="Target upload folder"
              className="input-field w-auto rounded-full py-1.5 pl-3.5 pr-8 text-xs"
            >
              <option value="logos">Upload to: Logos</option>
              <option value="photos">Upload to: Photos</option>
              <option value="documents">Upload to: Documents</option>
              <option value="general">Upload to: General</option>
            </select>
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="btn-primary text-xs disabled:opacity-60"
            >
              <Upload size={14} />
              {uploading ? 'Uploading…' : 'Add New Media'}
            </button>
          </div>
        </div>

        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragOver(false)
            handleFiles(e.dataTransfer.files)
          }}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              fileInputRef.current?.click()
            }
          }}
          className={`mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-7 text-center transition-colors ${
            dragOver
              ? 'border-accent bg-accent/[0.06]'
              : 'border-black/15 bg-surface/70 hover:border-accent/50 hover:bg-surface'
          }`}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-accent shadow-xs">
            <Upload size={18} />
          </span>
          <p className="mt-3 text-sm font-medium text-ink">
            {uploading
              ? 'Uploading files to private Vercel Blob storage…'
              : 'Drop logos, photos, or PDFs here — or click to browse'}
          </p>
          <p className="mt-1 text-xs text-muted">
            Supports PNG, SVG (sanitized), WebP, JPG, GIF, ICO, and PDF · up to 5 MB per file · multiple files supported
          </p>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/png,image/svg+xml,image/webp,image/jpeg,image/gif,image/x-icon,.ico,application/pdf"
            className="hidden"
            onChange={(e) => {
              handleFiles(e.target.files)
              e.target.value = ''
            }}
          />
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {FOLDERS.map((f) => {
            const active = folderFilter === f.id
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFolderFilter(f.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? 'bg-ink text-white shadow-sm'
                    : 'border border-black/[0.08] bg-white text-ink-2 hover:border-black/15 hover:text-ink'
                }`}
              >
                {f.label}{' '}
                <span className={active ? 'text-white/70' : 'text-muted'}>
                  ({folderCounts[f.id] ?? 0})
                </span>
              </button>
            )
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            size={14}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search media files…"
            className="input-field rounded-full py-2 pl-9 pr-8 text-xs"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Grid + WordPress-style Attachment Inspector */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className={selected ? 'lg:col-span-8' : 'lg:col-span-12'}>
          {filtered.length === 0 ? (
            <div className="infra-panel rounded-2xl p-12 text-center">
              <FolderOpen size={28} className="mx-auto text-muted" />
              <p className="mt-3 text-sm font-medium text-ink">
                {items.length === 0 ? 'Your Media Library is empty' : 'No matching media files'}
              </p>
              <p className="mt-1 text-xs text-muted">
                {items.length === 0
                  ? 'Drop your Blockhead, Tangelo, AWS, Fortinet, or personal brand logos above to get started.'
                  : 'Try clearing the search or switching folders.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4">
              {filtered.map((item) => {
                const isSelected = selected?.id === item.id
                const isImg = isImageMime(item.contentType)
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => syncSelection(item)}
                    className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-white text-left transition-all ${
                      isSelected
                        ? 'border-accent ring-2 ring-accent/25 shadow-sm'
                        : 'border-black/[0.08] hover:border-black/20'
                    }`}
                  >
                    <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:12px_12px] p-3">
                      {isImg ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.url}
                          alt={item.alt || item.filename}
                          className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-1.5 text-accent">
                          <FileText size={28} />
                          <span className="font-mono text-[10px] font-semibold uppercase">PDF</span>
                        </div>
                      )}
                      {isSelected && (
                        <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-white shadow-xs">
                          <Check size={11} />
                        </span>
                      )}
                      <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-ink-2 shadow-2xs">
                        {item.folder}
                      </span>
                    </div>
                    <div className="border-t border-black/[0.06] px-3 py-2">
                      <p className="truncate text-xs font-medium text-ink">{item.filename}</p>
                      <p className="font-mono text-[10px] text-muted">{formatBytes(item.size)}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Attachment Details Inspector (WordPress-style) */}
        {selected && (
          <aside className="lg:col-span-4">
            <div className="infra-panel sticky top-20 space-y-5 rounded-2xl p-5">
              <div className="flex items-center justify-between border-b border-black/[0.06] pb-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                  Attachment Details
                </p>
                <span className="font-mono text-[10px] text-muted">{selected.id}</span>
              </div>

              <div className="flex h-40 items-center justify-center overflow-hidden rounded-2xl border border-black/[0.07] bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:12px_12px] p-4">
                {isImageMime(selected.contentType) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selected.url}
                    alt={selected.alt || selected.filename}
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-accent">
                    <FileText size={36} />
                    <span className="text-xs font-medium">{selected.filename}</span>
                  </div>
                )}
              </div>

              <div className="space-y-1 text-xs text-ink-2">
                <p>
                  <span className="text-muted">Type:</span>{' '}
                  <span className="font-mono">{selected.contentType}</span>
                </p>
                <p>
                  <span className="text-muted">Size:</span>{' '}
                  <span className="font-mono">{formatBytes(selected.size)}</span>
                </p>
                <p>
                  <span className="text-muted">Uploaded:</span>{' '}
                  {new Date(selected.createdAt).toLocaleString()}
                </p>
              </div>

              {/* Copy URL */}
              <div>
                <label className="mono-label mb-1.5 block">File URL</label>
                <div className="flex gap-1.5">
                  <input
                    readOnly
                    value={selected.url}
                    className="input-field font-mono text-[11px] text-muted"
                  />
                  <button
                    type="button"
                    onClick={() => copyUrl(selected.url)}
                    className="btn-secondary shrink-0 px-3 py-1.5 text-xs"
                  >
                    {copied ? <Check size={13} className="text-ok" /> : <Copy size={13} />}
                  </button>
                </div>
              </div>

              {/* Metadata Form */}
              <div className="space-y-3 border-t border-black/[0.06] pt-4">
                <div>
                  <label className="mono-label mb-1 block">File Name</label>
                  <input
                    value={editFilename}
                    onChange={(e) => setEditFilename(e.target.value)}
                    className="input-field text-xs"
                  />
                </div>
                <div>
                  <label className="mono-label mb-1 block">Alt Text / Description</label>
                  <input
                    value={editAlt}
                    onChange={(e) => setEditAlt(e.target.value)}
                    className="input-field text-xs"
                  />
                </div>
                <div>
                  <label className="mono-label mb-1 block">Folder</label>
                  <select
                    value={editFolder}
                    onChange={(e) => setEditFolder(e.target.value as MediaFolder)}
                    className="input-field text-xs"
                  >
                    <option value="logos">Logos</option>
                    <option value="photos">Photos</option>
                    <option value="documents">Documents</option>
                    <option value="general">General</option>
                  </select>
                </div>
                <button
                  type="button"
                  disabled={savingMeta}
                  onClick={async () => {
                    setSavingMeta(true)
                    try {
                      await onUpdate(selected.id, {
                        filename: editFilename.trim() || selected.filename,
                        alt: editAlt.trim(),
                        folder: editFolder,
                      })
                    } finally {
                      setSavingMeta(false)
                    }
                  }}
                  className="btn-primary w-full justify-center text-xs disabled:opacity-60"
                >
                  <Save size={13} />
                  {savingMeta ? 'Saving…' : 'Save Details'}
                </button>
              </div>

              {/* Quick Assign Across Site */}
              <div className="space-y-2 border-t border-black/[0.06] pt-4">
                <p className="mono-label">Quick Assign</p>
                {isImageMime(selected.contentType) ? (
                  <div className="grid gap-2">
                    <button
                      type="button"
                      onClick={() => onAssignSetting('brand_logo_url', selected.url)}
                      className="btn-secondary w-full justify-center text-xs"
                    >
                      <Sparkles size={13} /> Set as Personal Brand Icon
                    </button>
                    <button
                      type="button"
                      onClick={() => onAssignSetting('profile_photo_url', selected.url)}
                      className="btn-secondary w-full justify-center text-xs"
                    >
                      <ImageIcon size={13} /> Set as Profile Photo
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onAssignSetting('resume_url', selected.url)}
                    className="btn-secondary w-full justify-center text-xs"
                  >
                    <FileText size={13} /> Set as Master Résumé PDF
                  </button>
                )}
              </div>

              {/* Delete Permanently */}
              <div className="border-t border-black/[0.06] pt-3">
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Delete "${selected.filename}" permanently from Media Library?`)) return
                    const ok = await onDelete(selected.id)
                    if (ok) {
                      const next = items.find((m) => m.id !== selected.id) ?? null
                      syncSelection(next)
                    }
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-red-200 bg-red-50/70 px-4 py-2 text-xs font-medium text-danger transition-colors hover:bg-red-100/70"
                >
                  <Trash2 size={13} /> Delete Permanently
                </button>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}

export function MediaPickerModal({
  open,
  title = 'Select or Upload Media',
  acceptType = 'image',
  defaultFolder = 'logos',
  items,
  onUpload,
  onSelect,
  onClose,
}: {
  open: boolean
  title?: string
  acceptType?: 'image' | 'pdf' | 'all'
  defaultFolder?: MediaFolder
  items: MediaAssetItem[]
  onUpload: (files: FileList | File[], folder: MediaFolder) => Promise<MediaAssetItem[]>
  onSelect: (asset: MediaAssetItem) => void
  onClose: () => void
}) {
  const [tab, setTab] = useState<'library' | 'upload'>('library')
  const [folderFilter, setFolderFilter] = useState<'all' | MediaFolder>('all')
  const [query, setQuery] = useState('')
  const [chosenId, setChosenId] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      if (acceptType === 'image' && !isImageMime(item.contentType)) return false
      if (acceptType === 'pdf' && item.contentType !== 'application/pdf') return false
      if (folderFilter !== 'all' && item.folder !== folderFilter) return false
      if (
        q &&
        !item.filename.toLowerCase().includes(q) &&
        !(item.alt || '').toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [items, acceptType, folderFilter, query])

  if (!open) return null

  const chosen = filtered.find((m) => m.id === chosenId) ?? null

  const handleUpload = async (files: FileList | File[] | null) => {
    if (!files || files.length === 0) return
    setUploading(true)
    try {
      const created = await onUpload(files, defaultFolder)
      if (created.length > 0) {
        setChosenId(created[0].id)
        setTab('library')
      }
    } finally {
      setUploading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-black/10 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-black/[0.07] px-6 py-4">
          <div className="flex items-center gap-4">
            <h3 className="font-display text-base font-semibold text-ink">{title}</h3>
            <div className="inline-flex rounded-full bg-surface p-1 text-xs">
              <button
                type="button"
                onClick={() => setTab('library')}
                className={`rounded-full px-3.5 py-1 font-medium transition-colors ${
                  tab === 'library' ? 'bg-white text-ink shadow-2xs' : 'text-ink-2 hover:text-ink'
                }`}
              >
                Media Library ({filtered.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('upload')}
                className={`rounded-full px-3.5 py-1 font-medium transition-colors ${
                  tab === 'upload' ? 'bg-white text-ink shadow-2xs' : 'text-ink-2 hover:text-ink'
                }`}
              >
                Upload New
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'upload' ? (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                handleUpload(e.dataTransfer.files)
              }}
              onClick={() => inputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  inputRef.current?.click()
                }
              }}
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-black/15 bg-surface/60 px-6 py-16 text-center transition-colors hover:border-accent/50"
            >
              <Upload size={28} className="text-accent" />
              <p className="mt-3 text-sm font-semibold text-ink">
                {uploading ? 'Uploading to Media Library…' : 'Drop file here or click to upload'}
              </p>
              <p className="mt-1 text-xs text-muted">
                {acceptType === 'pdf'
                  ? 'PDF up to 5 MB'
                  : 'PNG, SVG, WebP, JPG, GIF, or ICO up to 5 MB'}
              </p>
              <input
                ref={inputRef}
                type="file"
                accept={
                  acceptType === 'pdf'
                    ? 'application/pdf'
                    : 'image/png,image/svg+xml,image/webp,image/jpeg,image/gif,image/x-icon,.ico'
                }
                className="hidden"
                onChange={(e) => {
                  handleUpload(e.target.files)
                  e.target.value = ''
                }}
              />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {FOLDERS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFolderFilter(f.id)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        folderFilter === f.id
                          ? 'bg-ink text-white'
                          : 'border border-black/10 bg-surface text-ink-2 hover:text-ink'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <div className="relative w-full sm:w-56">
                  <Search
                    size={13}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                  />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Filter media…"
                    className="input-field rounded-full py-1.5 pl-8 pr-3 text-xs"
                  />
                </div>
              </div>

              {filtered.length === 0 ? (
                <div className="rounded-2xl border border-black/[0.06] bg-surface/60 p-10 text-center">
                  <p className="text-sm font-medium text-ink">No media items found</p>
                  <button
                    type="button"
                    onClick={() => setTab('upload')}
                    className="btn-primary mt-4 text-xs"
                  >
                    <Upload size={13} /> Upload a new file
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
                  {filtered.map((item) => {
                    const active = chosenId === item.id
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setChosenId(item.id)}
                        onDoubleClick={() => {
                          onSelect(item)
                          onClose()
                        }}
                        className={`relative flex flex-col overflow-hidden rounded-2xl border bg-white text-left transition-all ${
                          active
                            ? 'border-accent ring-2 ring-accent/25'
                            : 'border-black/[0.08] hover:border-black/20'
                        }`}
                      >
                        <div className="flex aspect-square items-center justify-center bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:10px_10px] p-2.5">
                          {isImageMime(item.contentType) ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.url}
                              alt={item.alt || item.filename}
                              className="max-h-full max-w-full object-contain"
                            />
                          ) : (
                            <FileText size={26} className="text-accent" />
                          )}
                        </div>
                        {active && (
                          <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-white">
                            <Check size={11} />
                          </span>
                        )}
                        <div className="border-t border-black/[0.06] px-2.5 py-1.5">
                          <p className="truncate text-[11px] font-medium text-ink">{item.filename}</p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-black/[0.07] bg-surface/60 px-6 py-3.5">
          <p className="truncate text-xs text-muted">
            {chosen ? `Selected: ${chosen.filename} (${formatBytes(chosen.size)})` : 'Select an asset or upload a new file'}
          </p>
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={onClose} className="btn-secondary px-4 py-1.5 text-xs">
              Cancel
            </button>
            <button
              type="button"
              disabled={!chosen}
              onClick={() => {
                if (!chosen) return
                onSelect(chosen)
                onClose()
              }}
              className="btn-primary px-4 py-1.5 text-xs disabled:opacity-50"
            >
              Use Selected Asset
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function LogoPickerField({
  label = 'Custom Logo (optional)',
  previewName,
  previewHint,
  value,
  onChange,
  mediaItems,
  onUploadToMedia,
}: {
  label?: string
  previewName: string
  previewHint?: string
  value: string
  onChange: (url: string) => void
  mediaItems: MediaAssetItem[]
  onUploadToMedia: (files: FileList | File[], folder: MediaFolder) => Promise<MediaAssetItem[]>
}) {
  const [pickerOpen, setPickerOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleQuickUpload = async (file?: File) => {
    if (!file) return
    setUploading(true)
    try {
      const created = await onUploadToMedia([file], 'logos')
      if (created[0]) {
        onChange(created[0].url)
      }
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="rounded-2xl border border-black/[0.07] bg-surface/70 p-4">
      <div className="flex flex-wrap items-center gap-4">
        <BrandLogo name={previewName || 'Logo'} hint={previewHint} logoUrl={value || null} size="lg" />
        <div className="min-w-0 flex-1 space-y-2">
          <div>
            <p className="mono-label">{label}</p>
            <p className="mt-0.5 text-xs text-muted">
              {value
                ? 'Using custom uploaded logo'
                : 'Using automatic built-in vector logo — upload or pick from Media Library to override.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              <FolderOpen size={13} /> Media Library
            </button>
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              <Upload size={13} /> {uploading ? 'Uploading…' : 'Upload Logo'}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:text-ink"
              >
                <RotateCcw size={12} /> Use Built-In Logo
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/svg+xml,image/webp,image/jpeg,image/gif,image/x-icon,.ico"
              className="hidden"
              onChange={(e) => {
                handleQuickUpload(e.target.files?.[0])
                e.target.value = ''
              }}
            />
          </div>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Or paste custom logo URL (leave blank for built-in logo)…"
            className="input-field py-1.5 font-mono text-[11px]"
          />
        </div>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        title={`Choose Logo for ${previewName || 'Item'}`}
        acceptType="image"
        defaultFolder="logos"
        items={mediaItems}
        onUpload={onUploadToMedia}
        onSelect={(asset) => onChange(asset.url)}
        onClose={() => setPickerOpen(false)}
      />
    </div>
  )
}
