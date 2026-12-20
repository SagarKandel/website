'use client'

import { useRef, useState } from 'react'
import { FileText, FolderOpen, Image as ImageIcon, RotateCcw, Save, Sparkles, Upload } from 'lucide-react'
import { DEFAULT_SETTINGS, type MediaAssetItem } from '@/lib/content'
import { FormField } from './CmsForms'
import { MediaPickerModal, type MediaFolder } from './MediaLibrary'

const ACCENTS = [
  { id: 'blue', label: 'Apple Blue', swatch: '#0071E3' },
  { id: 'teal', label: 'Deep Teal', swatch: '#0F766E' },
  { id: 'emerald', label: 'Forest Emerald', swatch: '#059669' },
  { id: 'slate', label: 'Enterprise Cobalt', swatch: '#1D4ED8' },
  { id: 'amber', label: 'Warm Copper', swatch: '#D97706' },
]

const SECTION_TOGGLES: { key: keyof typeof DEFAULT_SETTINGS; label: string }[] = [
  { key: 'show_marquee', label: 'Technology Ticker Strip' },
  { key: 'show_skills', label: '01 — What I Do & Skills' },
  { key: 'show_about', label: '02 — About & Principles' },
  { key: 'show_experience', label: '03 — Experience' },
  { key: 'show_projects', label: '04 — Selected Work' },
  { key: 'show_certifications', label: '05a — Certifications & Honours' },
  { key: 'show_education', label: '05b — Education' },
  { key: 'show_beyond', label: '06 — Beyond the Rack & Travel Map' },
  { key: 'show_contact', label: '07 — Contact Form & Channels' },
]

export function SettingsEditor({
  settings,
  mediaItems,
  onChange,
  onSave,
  onUploadMedia,
  onUploadToMedia,
  onAssignSetting,
  onResetBrandLogo,
  saving,
  savedNotice,
}: {
  settings: Record<string, string>
  mediaItems: MediaAssetItem[]
  onChange: (key: string, value: string) => void
  onSave: () => void
  onUploadMedia: (type: 'resume-pdf' | 'avatar' | 'brand-logo', file: File) => Promise<void>
  onUploadToMedia: (files: FileList | File[], folder: MediaFolder) => Promise<MediaAssetItem[]>
  onAssignSetting: (key: 'brand_logo_url' | 'profile_photo_url' | 'resume_url', url: string) => Promise<void>
  onResetBrandLogo: () => Promise<void>
  saving: boolean
  savedNotice: boolean
}) {
  const val = (k: keyof typeof DEFAULT_SETTINGS) => settings[k] ?? DEFAULT_SETTINGS[k]
  const pdfInputRef = useRef<HTMLInputElement>(null)
  const photoInputRef = useRef<HTMLInputElement>(null)
  const brandInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState<'resume-pdf' | 'avatar' | 'brand-logo' | null>(null)
  const [resettingBrand, setResettingBrand] = useState(false)
  const [pickerTarget, setPickerTarget] = useState<'brand_logo_url' | 'profile_photo_url' | 'resume_url' | null>(null)

  const handleUpload = async (type: 'resume-pdf' | 'avatar' | 'brand-logo', file?: File) => {
    if (!file) return
    setUploading(type)
    try {
      await onUploadMedia(type, file)
    } finally {
      setUploading(null)
    }
  }

  const handleResetBrand = async () => {
    setResettingBrand(true)
    try {
      await onResetBrandLogo()
    } finally {
      setResettingBrand(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Sticky save bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-black/[0.08] bg-white px-5 py-4 shadow-sm">
        <div>
          <p className="font-display text-sm font-semibold text-ink">
            Site Content, Media & Theme
          </p>
          <p className="text-xs text-muted">
            Changes publish immediately to sagarkandel.com and the in-site /resume viewer.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {savedNotice && (
            <span className="text-xs font-medium text-ok">Saved</span>
          )}
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="btn-primary text-xs disabled:opacity-60"
          >
            <Save size={14} />
            {saving ? 'Saving…' : 'Save All Settings'}
          </button>
        </div>
      </div>

      {/* Direct Media Uploads: Personal Brand Logo, Profile Photo & Latest Résumé PDF */}
      <div className="infra-panel rounded-2xl p-6 space-y-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
          Brand Icon, Profile Photo & Résumé PDF
        </p>

        <div className="grid gap-5 lg:grid-cols-3">
          {/* Personal Brand Icon / Logo Upload */}
          <div className="flex items-center gap-4 rounded-2xl bg-surface p-4">
            {val('brand_logo_url') ? (
              <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-black/10 bg-white p-2 shadow-2xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={val('brand_logo_url')}
                  alt="Personal brand icon preview"
                  className="h-full w-full object-contain"
                />
              </span>
            ) : (
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-ink font-display text-lg font-bold tracking-tight text-white">
                SK
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink">Personal Brand Icon</p>
              <p className="truncate text-xs text-muted">
                {val('brand_logo_url')
                  ? 'Custom icon active (Nav, Footer & Favicon)'
                  : 'PNG, SVG, WebP or ICO · Nav, Footer & Favicon'}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={uploading === 'brand-logo'}
                  onClick={() => brandInputRef.current?.click()}
                  className="btn-secondary px-2.5 py-1.5 text-xs"
                >
                  <Sparkles size={12} />
                  {uploading === 'brand-logo' ? 'Uploading…' : 'Upload'}
                </button>
                <button
                  type="button"
                  onClick={() => setPickerTarget('brand_logo_url')}
                  className="btn-secondary px-2.5 py-1.5 text-xs"
                >
                  <FolderOpen size={12} /> Library
                </button>
                {val('brand_logo_url') && (
                  <button
                    type="button"
                    disabled={resettingBrand}
                    onClick={handleResetBrand}
                    title="Reset to default monogram"
                    className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white px-2.5 py-1.5 text-xs font-medium text-muted transition-colors hover:text-ink"
                  >
                    <RotateCcw size={12} />
                    Reset
                  </button>
                )}
              </div>
              <input
                ref={brandInputRef}
                type="file"
                accept="image/png,image/svg+xml,image/webp,image/jpeg,image/x-icon,.ico"
                className="hidden"
                onChange={(e) => {
                  handleUpload('brand-logo', e.target.files?.[0])
                  e.target.value = ''
                }}
              />
            </div>
          </div>

          {/* Portrait Photo Upload */}
          <div className="flex items-center gap-4 rounded-2xl bg-surface p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={val('profile_photo_url') || '/sagar-profile.jpg'}
              alt="Profile preview"
              className="h-16 w-16 shrink-0 rounded-2xl border border-black/10 object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink">Professional Photo</p>
              <p className="truncate text-xs text-muted">{val('profile_photo_url') || '/sagar-profile.jpg'}</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={uploading === 'avatar'}
                  onClick={() => photoInputRef.current?.click()}
                  className="btn-secondary px-2.5 py-1.5 text-xs"
                >
                  <ImageIcon size={12} />
                  {uploading === 'avatar' ? 'Uploading…' : 'Upload'}
                </button>
                <button
                  type="button"
                  onClick={() => setPickerTarget('profile_photo_url')}
                  className="btn-secondary px-2.5 py-1.5 text-xs"
                >
                  <FolderOpen size={12} /> Library
                </button>
              </div>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  handleUpload('avatar', e.target.files?.[0])
                  e.target.value = ''
                }}
              />
            </div>
          </div>

          {/* Resume PDF Upload */}
          <div className="flex items-center gap-4 rounded-2xl bg-surface p-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-accent/10 text-accent">
              <FileText size={24} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink">Latest Résumé PDF</p>
              <p className="truncate text-xs text-muted">{val('resume_url') || '/Sagar_Kandel_Resume.pdf'}</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={uploading === 'resume-pdf'}
                  onClick={() => pdfInputRef.current?.click()}
                  className="btn-secondary px-2.5 py-1.5 text-xs"
                >
                  <Upload size={12} />
                  {uploading === 'resume-pdf' ? 'Uploading…' : 'Upload PDF'}
                </button>
                <button
                  type="button"
                  onClick={() => setPickerTarget('resume_url')}
                  className="btn-secondary px-2.5 py-1.5 text-xs"
                >
                  <FolderOpen size={12} /> Library
                </button>
              </div>
              <input
                ref={pdfInputRef}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => {
                  handleUpload('resume-pdf', e.target.files?.[0])
                  e.target.value = ''
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <MediaPickerModal
        open={Boolean(pickerTarget)}
        title={
          pickerTarget === 'brand_logo_url'
            ? 'Select Personal Brand Icon'
            : pickerTarget === 'profile_photo_url'
              ? 'Select Professional Photo'
              : 'Select Résumé PDF'
        }
        acceptType={pickerTarget === 'resume_url' ? 'pdf' : 'image'}
        defaultFolder={
          pickerTarget === 'brand_logo_url'
            ? 'logos'
            : pickerTarget === 'profile_photo_url'
              ? 'photos'
              : 'documents'
        }
        items={mediaItems}
        onUpload={onUploadToMedia}
        onSelect={(asset) => {
          if (pickerTarget) {
            onAssignSetting(pickerTarget, asset.url)
          }
        }}
        onClose={() => setPickerTarget(null)}
      />

      {/* Appearance & Section Visibility */}
      <div className="infra-panel rounded-2xl p-6 space-y-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
          Appearance & Section Visibility
        </p>

        <div>
          <p className="mono-label mb-3">Accent Palette</p>
          <div className="flex flex-wrap gap-2.5">
            {ACCENTS.map((a) => {
              const active = val('theme_accent') === a.id
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    onChange('theme_accent', a.id)
                    document.documentElement.dataset.accent = a.id
                  }}
                  className={`flex items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-medium transition-all ${
                    active
                      ? 'border-accent bg-accent/10 text-ink'
                      : 'border-black/10 bg-surface text-ink-2 hover:border-black/20'
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: a.swatch }}
                  />
                  {a.label}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <p className="mono-label mb-3">Show / Hide Portfolio Sections</p>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {SECTION_TOGGLES.map((t) => {
              const enabled = val(t.key) !== 'false'
              return (
                <label
                  key={t.key}
                  className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-colors ${
                    enabled
                      ? 'border-black/10 bg-surface text-ink'
                      : 'border-black/5 bg-white text-muted'
                  }`}
                >
                  <span className="pr-2">{t.label}</span>
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={(e) => onChange(t.key, e.target.checked ? 'true' : 'false')}
                    className="accent-accent"
                  />
                </label>
              )
            })}
          </div>
        </div>
      </div>

      {/* Hero & Identity */}
      <div className="infra-panel rounded-2xl p-6 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
          Hero & Identity
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          <FormField label="Full Name" value={val('hero_name')} onChange={(v) => onChange('hero_name', v)} />
          <FormField label="Primary Role" value={val('hero_role')} onChange={(v) => onChange('hero_role', v)} />
          <FormField label="Current Employer" value={val('hero_employer')} onChange={(v) => onChange('hero_employer', v)} />
          <FormField label="Location" value={val('hero_location')} onChange={(v) => onChange('hero_location', v)} />
          <FormField label="Timezone" value={val('hero_timezone')} onChange={(v) => onChange('hero_timezone', v)} />
          <FormField label="Work Rights Line" value={val('hero_work_rights')} onChange={(v) => onChange('hero_work_rights', v)} />
        </div>
        <FormField label="Hero Headline" value={val('hero_headline')} onChange={(v) => onChange('hero_headline', v)} />
        <FormField label="Hero Bio / Summary" value={val('hero_bio')} onChange={(v) => onChange('hero_bio', v)} textarea rows={3} />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Primary Button Text" value={val('hero_primary_cta')} onChange={(v) => onChange('hero_primary_cta', v)} />
          <FormField label="Secondary Button Text" value={val('hero_secondary_cta')} onChange={(v) => onChange('hero_secondary_cta', v)} />
        </div>
        <div className="grid items-end gap-4 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-black/10 bg-surface px-3.5 py-2.5 text-xs font-medium text-ink">
            <input
              type="checkbox"
              checked={val('hero_available') === 'true'}
              onChange={(e) => onChange('hero_available', e.target.checked ? 'true' : 'false')}
              className="accent-accent"
            />
            Show availability indicator in Hero
          </label>
          <FormField
            label="Availability Status Text"
            value={val('hero_available_text')}
            onChange={(v) => onChange('hero_available_text', v)}
          />
        </div>

        <div className="pt-2">
          <p className="mono-label mb-3">Hero Key Metric Strip (4 cards)</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="space-y-2 rounded-2xl bg-surface p-3.5">
                <FormField
                  label={`Metric ${n} Value`}
                  value={val(`hero_stat${n}_value` as keyof typeof DEFAULT_SETTINGS)}
                  onChange={(v) => onChange(`hero_stat${n}_value`, v)}
                />
                <FormField
                  label={`Metric ${n} Label`}
                  value={val(`hero_stat${n}_label` as keyof typeof DEFAULT_SETTINGS)}
                  onChange={(v) => onChange(`hero_stat${n}_label`, v)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Infrastructure Stack & Ticker */}
      <div className="infra-panel rounded-2xl p-6 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
          Infrastructure Stack Explorer & Tech Ticker
        </p>
        <FormField
          label="Interactive Stack Layers (one per line: Layer Title | Stack/Protocols | Summary)"
          value={val('arch_layers')}
          onChange={(v) => onChange('arch_layers', v)}
          textarea
          rows={5}
        />
        <FormField
          label="Marquee / Ticker Items (separated by · or commas)"
          value={val('marquee_items')}
          onChange={(v) => onChange('marquee_items', v)}
          textarea
          rows={2}
        />
      </div>

      {/* Profile, Principles & What I Do */}
      <div className="infra-panel rounded-2xl p-6 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
          What I Do, About & Operating Principles
        </p>
        <FormField
          label="What I Do Cards (one per line: Title | Description)"
          value={val('specialisms')}
          onChange={(v) => onChange('specialisms', v)}
          textarea
          rows={6}
        />
        <FormField label="About Section Heading" value={val('about_heading')} onChange={(v) => onChange('about_heading', v)} />
        <FormField label="About Narrative (new line = new paragraph)" value={val('about_story')} onChange={(v) => onChange('about_story', v)} textarea rows={4} />
        <FormField label="Where I Come From (Roots & Background)" value={val('about_roots')} onChange={(v) => onChange('about_roots', v)} textarea rows={3} />
        <FormField label="How I Built My Interest in IT & Self-Hosting" value={val('about_it_spark')} onChange={(v) => onChange('about_it_spark', v)} textarea rows={3} />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Hero Portrait Hover Bio" value={val('hero_hover_bio')} onChange={(v) => onChange('hero_hover_bio', v)} textarea rows={2} />
          <FormField label="Hero Portrait Hover Tags (separated by ·)" value={val('hero_hover_tags')} onChange={(v) => onChange('hero_hover_tags', v)} textarea rows={2} />
        </div>
        <FormField
          label="How I Work Principles (one per line: Title | Description)"
          value={val('about_principles')}
          onChange={(v) => onChange('about_principles', v)}
          textarea
          rows={5}
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <FormField label="Spec: Current Employer" value={val('about_currently')} onChange={(v) => onChange('about_currently', v)} />
          <FormField label="Spec: Role" value={val('about_role')} onChange={(v) => onChange('about_role', v)} />
          <FormField label="Spec: Experience" value={val('about_experience')} onChange={(v) => onChange('about_experience', v)} />
          <FormField label="Spec: Education" value={val('about_education')} onChange={(v) => onChange('about_education', v)} />
          <FormField label="Spec: Certifications" value={val('about_cert')} onChange={(v) => onChange('about_cert', v)} />
          <FormField label="Spec: Languages" value={val('about_languages')} onChange={(v) => onChange('about_languages', v)} />
        </div>
      </div>

      {/* Beyond the Rack — Aviation, Hobbies & Interactive Travel Map */}
      <div className="infra-panel rounded-2xl p-6 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
          Beyond the Rack — Aviation, Hobbies & Travel Map
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Section Heading" value={val('beyond_heading')} onChange={(v) => onChange('beyond_heading', v)} />
          <FormField label="Cloud & Aviation Quote" value={val('beyond_cloud_quote')} onChange={(v) => onChange('beyond_cloud_quote', v)} />
        </div>
        <FormField label="Section Subtitle" value={val('beyond_subtitle')} onChange={(v) => onChange('beyond_subtitle', v)} textarea rows={2} />
        <FormField
          label="Interactive Travel Map Destinations (one per line: Code | City | Country | Lat | Lng | Tag | Note)"
          value={val('travel_places')}
          onChange={(v) => onChange('travel_places', v)}
          textarea
          rows={7}
        />
      </div>

      {/* Contact, Socials & Footer */}
      <div className="infra-panel rounded-2xl p-6 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
          Contact Channels & Footer
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Contact Heading" value={val('contact_heading')} onChange={(v) => onChange('contact_heading', v)} />
          <FormField label="Public Email" value={val('social_email')} onChange={(v) => onChange('social_email', v)} />
        </div>
        <FormField label="Contact Subtitle" value={val('contact_subtitle')} onChange={(v) => onChange('contact_subtitle', v)} textarea rows={2} />
        <div className="grid gap-4 sm:grid-cols-3">
          <FormField label="LinkedIn URL" value={val('social_linkedin')} onChange={(v) => onChange('social_linkedin', v)} />
          <FormField label="GitHub URL" value={val('social_github')} onChange={(v) => onChange('social_github', v)} />
          <FormField label="Public Phone (optional — blank hides it)" value={val('social_phone')} onChange={(v) => onChange('social_phone', v)} placeholder="Leave blank for privacy" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Footer Tagline" value={val('footer_tagline')} onChange={(v) => onChange('footer_tagline', v)} />
          <FormField label="Footer Copyright Name" value={val('footer_copyright')} onChange={(v) => onChange('footer_copyright', v)} />
        </div>
      </div>
    </div>
  )
}
