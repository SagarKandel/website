'use client'

import { Save } from 'lucide-react'
import { DEFAULT_SETTINGS } from '@/lib/content'
import { FormField } from './CmsForms'

const ACCENTS = [
  { id: 'cyan', label: 'Steel Cyan', swatch: '#38BDF8' },
  { id: 'teal', label: 'Optical Teal', swatch: '#2DD4BF' },
  { id: 'emerald', label: 'Signal Green', swatch: '#10B981' },
  { id: 'blue', label: 'Enterprise Blue', swatch: '#60A5FA' },
  { id: 'amber', label: 'Telemetry Amber', swatch: '#F59E0B' },
]

const SECTION_TOGGLES: { key: keyof typeof DEFAULT_SETTINGS; label: string }[] = [
  { key: 'show_marquee', label: 'Technology Ticker Strip' },
  { key: 'show_about', label: '01 — Profile & Principles' },
  { key: 'show_experience', label: '02 — Professional Experience' },
  { key: 'show_skills', label: '03 — Capabilities & Skills Matrix' },
  { key: 'show_projects', label: '04 — Architecture & Projects' },
  { key: 'show_certifications', label: '05a — Certifications & Honours' },
  { key: 'show_education', label: '05b — Education & Training' },
  { key: 'show_contact', label: '06 — Contact Form & Channels' },
]

export function SettingsEditor({
  settings,
  onChange,
  onSave,
  saving,
  savedNotice,
}: {
  settings: Record<string, string>
  onChange: (key: string, value: string) => void
  onSave: () => void
  saving: boolean
  savedNotice: boolean
}) {
  const val = (k: keyof typeof DEFAULT_SETTINGS) => settings[k] ?? DEFAULT_SETTINGS[k]

  return (
    <div className="space-y-6">
      {/* Sticky save bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line/12 bg-panel/90 px-5 py-3.5">
        <div>
          <p className="font-display text-sm font-semibold text-ink">
            Site Content, Theme & Visibility
          </p>
          <p className="text-xs text-muted">
            Changes publish immediately to the live portfolio and /resume page once saved.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {savedNotice && (
            <span className="font-mono text-xs text-ok">Saved to database</span>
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

      {/* Appearance & Section Visibility */}
      <div className="infra-panel rounded-lg p-6 space-y-6">
        <p className="mono-label text-accent">Appearance & Section Visibility</p>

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
                  className={`flex items-center gap-2.5 rounded-md border px-3.5 py-2 text-xs font-medium transition-all ${
                    active
                      ? 'border-accent bg-accent/10 text-ink'
                      : 'border-line/12 bg-bg/60 text-ink-2 hover:border-line/25'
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
                  className={`flex cursor-pointer items-center justify-between rounded-md border px-3.5 py-2.5 text-xs transition-colors ${
                    enabled
                      ? 'border-line/15 bg-bg/80 text-ink'
                      : 'border-line/8 bg-bg/30 text-muted'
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
      <div className="infra-panel rounded-lg p-6 space-y-4">
        <p className="mono-label text-accent">Hero & Identity</p>
        <div className="grid gap-4 sm:grid-cols-3">
          <FormField label="Full Name" value={val('hero_name')} onChange={(v) => onChange('hero_name', v)} />
          <FormField label="Primary Role" value={val('hero_role')} onChange={(v) => onChange('hero_role', v)} />
          <FormField label="Current Employer" value={val('hero_employer')} onChange={(v) => onChange('hero_employer', v)} />
          <FormField label="Location" value={val('hero_location')} onChange={(v) => onChange('hero_location', v)} />
          <FormField label="Timezone" value={val('hero_timezone')} onChange={(v) => onChange('hero_timezone', v)} />
          <FormField label="Status Coordinate Line" value={val('hero_status_code')} onChange={(v) => onChange('hero_status_code', v)} />
        </div>
        <FormField label="Hero Headline" value={val('hero_headline')} onChange={(v) => onChange('hero_headline', v)} />
        <FormField label="Hero Bio / Summary" value={val('hero_bio')} onChange={(v) => onChange('hero_bio', v)} textarea rows={3} />
        <div className="grid gap-4 sm:grid-cols-3">
          <FormField label="Primary Button Text" value={val('hero_primary_cta')} onChange={(v) => onChange('hero_primary_cta', v)} />
          <FormField label="Secondary Button Text" value={val('hero_secondary_cta')} onChange={(v) => onChange('hero_secondary_cta', v)} />
          <FormField
            label="External Résumé PDF URL (blank = built-in /resume)"
            value={val('resume_url')}
            onChange={(v) => onChange('resume_url', v)}
            placeholder="https://..."
          />
        </div>
        <div className="grid items-end gap-4 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center gap-2.5 rounded-md border border-line/12 bg-bg/70 px-3.5 py-2.5 text-xs text-ink">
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
              <div key={n} className="space-y-2 rounded-md border border-line/10 bg-bg/60 p-3">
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

      {/* Interactive Infrastructure Stack & Ticker */}
      <div className="infra-panel rounded-lg p-6 space-y-4">
        <p className="mono-label text-accent">Hero Infrastructure Stack & Tech Ticker</p>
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

      {/* Profile, Principles & Core Capabilities */}
      <div className="infra-panel rounded-lg p-6 space-y-4">
        <p className="mono-label text-accent">Profile, Operating Principles & Capabilities</p>
        <FormField label="Profile Section Heading" value={val('about_heading')} onChange={(v) => onChange('about_heading', v)} />
        <FormField label="Profile Narrative (new line = new paragraph)" value={val('about_story')} onChange={(v) => onChange('about_story', v)} textarea rows={4} />
        <FormField
          label="Operating Principles (one per line: Title | Description)"
          value={val('about_principles')}
          onChange={(v) => onChange('about_principles', v)}
          textarea
          rows={5}
        />
        <FormField
          label="Core Capabilities / What I Do (one per line: Title | Description)"
          value={val('specialisms')}
          onChange={(v) => onChange('specialisms', v)}
          textarea
          rows={6}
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

      {/* Contact, Socials & Footer */}
      <div className="infra-panel rounded-lg p-6 space-y-4">
        <p className="mono-label text-accent">Contact Channels & Footer</p>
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
