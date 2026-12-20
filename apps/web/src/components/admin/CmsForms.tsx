'use client'

import { useState } from 'react'
import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  MediaAssetItem,
  ProjectItem,
  SkillItem,
} from '@/lib/content'
import { LogoPickerField, type MediaFolder } from './MediaLibrary'

type MediaUploadFn = (files: FileList | File[], folder: MediaFolder) => Promise<MediaAssetItem[]>

export function FormField({
  label,
  value,
  onChange,
  placeholder,
  textarea,
  rows = 3,
  type = 'text',
}: {
  label: string
  value: string | number
  onChange: (v: string) => void
  placeholder?: string
  textarea?: boolean
  rows?: number
  type?: string
}) {
  return (
    <div>
      <label className="mono-label mb-1.5 block">{label}</label>
      {textarea ? (
        <textarea
          rows={rows}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="input-field resize-y font-sans text-sm"
        />
      ) : (
        <input
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="input-field font-sans text-sm"
        />
      )}
    </div>
  )
}

export function ExperienceForm({
  initial,
  mediaItems = [],
  onUploadToMedia,
  onSave,
  onCancel,
}: {
  initial?: Partial<ExperienceItem>
  mediaItems?: MediaAssetItem[]
  onUploadToMedia: MediaUploadFn
  onSave: (data: any) => void
  onCancel: () => void
}) {
  const [form, setForm] = useState({
    company: initial?.company || '',
    role: initial?.role || '',
    location: initial?.location || 'Sydney, NSW',
    startDate: initial?.startDate || '',
    endDate: initial?.endDate || '',
    description: initial?.description || '',
    tech: (initial?.tech || []).join(', '),
    logoUrl: initial?.logoUrl || '',
    order: initial?.order ?? 0,
  })

  return (
    <div className="infra-panel space-y-4 rounded-2xl p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Company" value={form.company} onChange={(v) => setForm({ ...form, company: v })} />
        <FormField label="Role / Title" value={form.role} onChange={(v) => setForm({ ...form, role: v })} />
      </div>
      <LogoPickerField
        label="Company Logo"
        previewName={form.company || 'Company'}
        value={form.logoUrl}
        onChange={(url) => setForm({ ...form, logoUrl: url })}
        mediaItems={mediaItems}
        onUploadToMedia={onUploadToMedia}
      />
      <div className="grid gap-4 sm:grid-cols-4">
        <FormField label="Location" value={form.location} onChange={(v) => setForm({ ...form, location: v })} />
        <FormField label="Start Date (e.g. Dec 2023)" value={form.startDate} onChange={(v) => setForm({ ...form, startDate: v })} />
        <FormField label="End Date (blank = Present)" value={form.endDate} onChange={(v) => setForm({ ...form, endDate: v })} />
        <FormField label="Order" type="number" value={form.order} onChange={(v) => setForm({ ...form, order: Number(v) || 0 })} />
      </div>
      <FormField
        label="Key Responsibilities (one bullet per line)"
        value={form.description}
        onChange={(v) => setForm({ ...form, description: v })}
        textarea
        rows={6}
      />
      <FormField
        label="Technologies (comma separated)"
        value={form.tech}
        onChange={(v) => setForm({ ...form, tech: v })}
        placeholder="Cisco, BGP, OSPF, Hyper-V, AWS"
      />
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={() =>
            onSave({
              ...form,
              endDate: form.endDate.trim() || null,
              location: form.location.trim() || null,
              logoUrl: form.logoUrl.trim() || null,
              tech: form.tech
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean),
            })
          }
          className="btn-primary text-xs"
        >
          Save Experience
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary text-xs">
          Cancel
        </button>
      </div>
    </div>
  )
}

export function ProjectForm({
  initial,
  mediaItems = [],
  onUploadToMedia,
  onSave,
  onCancel,
}: {
  initial?: Partial<ProjectItem>
  mediaItems?: MediaAssetItem[]
  onUploadToMedia: MediaUploadFn
  onSave: (data: any) => void
  onCancel: () => void
}) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    category: initial?.category || 'Infrastructure',
    description: initial?.description || '',
    longDesc: initial?.longDesc || '',
    metrics: initial?.metrics || '',
    tech: (initial?.tech || []).join(', '),
    github: initial?.github || '',
    demo: initial?.demo || '',
    logoUrl: initial?.logoUrl || '',
    featured: initial?.featured ?? false,
    published: initial?.published ?? true,
    order: initial?.order ?? 0,
  })

  return (
    <div className="infra-panel space-y-4 rounded-2xl p-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <FormField label="Project Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
        </div>
        <FormField label="Category" value={form.category} onChange={(v) => setForm({ ...form, category: v })} />
      </div>
      <LogoPickerField
        label="Project / Platform Logo"
        previewName={form.category || form.title || 'Project'}
        previewHint={`${form.title} ${form.tech}`}
        value={form.logoUrl}
        onChange={(url) => setForm({ ...form, logoUrl: url })}
        mediaItems={mediaItems}
        onUploadToMedia={onUploadToMedia}
      />
      <FormField label="Short Summary" value={form.description} onChange={(v) => setForm({ ...form, description: v })} textarea rows={2} />
      <FormField label="Detailed Architecture Notes" value={form.longDesc} onChange={(v) => setForm({ ...form, longDesc: v })} textarea rows={4} />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Key Metrics / Highlights" value={form.metrics} onChange={(v) => setForm({ ...form, metrics: v })} placeholder="e.g. L2/L3 HA · BGP/OSPF · 99.99% SLA" />
        <FormField label="Technologies (comma separated)" value={form.tech} onChange={(v) => setForm({ ...form, tech: v })} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="GitHub URL (optional)" value={form.github} onChange={(v) => setForm({ ...form, github: v })} />
        <FormField label="Live / Demo URL (optional)" value={form.demo} onChange={(v) => setForm({ ...form, demo: v })} />
        <FormField label="Order" type="number" value={form.order} onChange={(v) => setForm({ ...form, order: Number(v) || 0 })} />
      </div>
      <div className="flex flex-wrap gap-6 pt-1 text-xs text-ink-2">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            className="accent-accent"
          />
          Featured (Core System)
        </label>
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(e) => setForm({ ...form, published: e.target.checked })}
            className="accent-accent"
          />
          Published on live site
        </label>
      </div>
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={() =>
            onSave({
              ...form,
              logoUrl: form.logoUrl.trim() || null,
              tech: form.tech
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean),
            })
          }
          className="btn-primary text-xs"
        >
          Save Project
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary text-xs">
          Cancel
        </button>
      </div>
    </div>
  )
}

export function SkillForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Partial<SkillItem>
  onSave: (data: any) => void
  onCancel: () => void
}) {
  const [form, setForm] = useState({
    name: initial?.name || '',
    category: initial?.category || 'Networking & Routing',
    level: initial?.level ?? 85,
    order: initial?.order ?? 0,
  })

  return (
    <div className="infra-panel space-y-4 rounded-2xl p-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="Skill Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
        <FormField label="Category" value={form.category} onChange={(v) => setForm({ ...form, category: v })} />
        <FormField label="Display Order" type="number" value={form.order} onChange={(v) => setForm({ ...form, order: Number(v) || 0 })} />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={() => onSave(form)} className="btn-primary text-xs">
          Save Skill
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary text-xs">
          Cancel
        </button>
      </div>
    </div>
  )
}

export function CertificationForm({
  initial,
  mediaItems = [],
  onUploadToMedia,
  onSave,
  onCancel,
}: {
  initial?: Partial<CertificationItem>
  mediaItems?: MediaAssetItem[]
  onUploadToMedia: MediaUploadFn
  onSave: (data: any) => void
  onCancel: () => void
}) {
  const [form, setForm] = useState({
    name: initial?.name || '',
    issuer: initial?.issuer || '',
    issuedDate: initial?.issuedDate || '',
    credentialId: initial?.credentialId || '',
    credentialUrl: initial?.credentialUrl || '',
    logoUrl: initial?.logoUrl || '',
    category: initial?.category || 'Certification',
    order: initial?.order ?? 0,
  })

  return (
    <div className="infra-panel space-y-4 rounded-2xl p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Certification / Honor Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
        <FormField label="Issuing Organization" value={form.issuer} onChange={(v) => setForm({ ...form, issuer: v })} />
      </div>
      <LogoPickerField
        label="Issuer / Certification Badge Logo"
        previewName={form.issuer || form.name || 'Certification'}
        previewHint={form.name}
        value={form.logoUrl}
        onChange={(url) => setForm({ ...form, logoUrl: url })}
        mediaItems={mediaItems}
        onUploadToMedia={onUploadToMedia}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="Issued Date (e.g. Sep 2022)" value={form.issuedDate} onChange={(v) => setForm({ ...form, issuedDate: v })} />
        <div>
          <label className="mono-label mb-1.5 block">Category</label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="input-field text-sm"
          >
            <option value="Certification">Certification</option>
            <option value="Membership">Membership</option>
            <option value="Honor">Honor</option>
          </select>
        </div>
        <FormField label="Order" type="number" value={form.order} onChange={(v) => setForm({ ...form, order: Number(v) || 0 })} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Credential ID" value={form.credentialId} onChange={(v) => setForm({ ...form, credentialId: v })} />
        <FormField label="Verification URL (optional)" value={form.credentialUrl} onChange={(v) => setForm({ ...form, credentialUrl: v })} />
      </div>
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={() => onSave({ ...form, logoUrl: form.logoUrl.trim() || null })}
          className="btn-primary text-xs"
        >
          Save Credential
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary text-xs">
          Cancel
        </button>
      </div>
    </div>
  )
}

export function EducationForm({
  initial,
  mediaItems = [],
  onUploadToMedia,
  onSave,
  onCancel,
}: {
  initial?: Partial<EducationItem>
  mediaItems?: MediaAssetItem[]
  onUploadToMedia: MediaUploadFn
  onSave: (data: any) => void
  onCancel: () => void
}) {
  const [form, setForm] = useState({
    institution: initial?.institution || '',
    degree: initial?.degree || '',
    location: initial?.location || 'Sydney, NSW',
    startDate: initial?.startDate || '',
    endDate: initial?.endDate || '',
    details: initial?.details || '',
    logoUrl: initial?.logoUrl || '',
    order: initial?.order ?? 0,
  })

  return (
    <div className="infra-panel space-y-4 rounded-2xl p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Institution" value={form.institution} onChange={(v) => setForm({ ...form, institution: v })} />
        <FormField label="Degree / Program" value={form.degree} onChange={(v) => setForm({ ...form, degree: v })} />
      </div>
      <LogoPickerField
        label="Institution Logo"
        previewName={form.institution || 'Institution'}
        value={form.logoUrl}
        onChange={(url) => setForm({ ...form, logoUrl: url })}
        mediaItems={mediaItems}
        onUploadToMedia={onUploadToMedia}
      />
      <div className="grid gap-4 sm:grid-cols-4">
        <FormField label="Location" value={form.location} onChange={(v) => setForm({ ...form, location: v })} />
        <FormField label="Start Date" value={form.startDate} onChange={(v) => setForm({ ...form, startDate: v })} />
        <FormField label="End Date" value={form.endDate} onChange={(v) => setForm({ ...form, endDate: v })} />
        <FormField label="Order" type="number" value={form.order} onChange={(v) => setForm({ ...form, order: Number(v) || 0 })} />
      </div>
      <FormField label="Details / Highlights" value={form.details} onChange={(v) => setForm({ ...form, details: v })} textarea rows={3} />
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={() => onSave({ ...form, logoUrl: form.logoUrl.trim() || null })}
          className="btn-primary text-xs"
        >
          Save Education
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary text-xs">
          Cancel
        </button>
      </div>
    </div>
  )
}
