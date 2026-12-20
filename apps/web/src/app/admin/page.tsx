'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import {
  Activity,
  Award,
  BarChart3,
  Briefcase,
  Cpu,
  Database,
  Download,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  HardDrive,
  Images,
  Inbox,
  LogOut,
  Plus,
  RefreshCw,
  Server,
  ShieldCheck,
  Sliders,
  Trash2,
  Upload,
} from 'lucide-react'
import {
  CertificationItem,
  DEFAULT_SETTINGS,
  EducationItem,
  ExperienceItem,
  MediaAssetItem,
  ProjectItem,
  SkillItem,
  useSiteContent,
} from '@/lib/content'
import { BrandLogo } from '@/components/ui/BrandLogo'
import {
  CertificationForm,
  EducationForm,
  ExperienceForm,
  ProjectForm,
  SkillForm,
} from '@/components/admin/CmsForms'
import { SettingsEditor } from '@/components/admin/SettingsEditor'
import {
  inferMimeType,
  MediaLibraryView,
  type MediaFolder,
} from '@/components/admin/MediaLibrary'
import { optimizeFileForCmsUpload } from '@/lib/imageOptimize'

// ── Types ─────────────────────────────────────────────────────────────────────

interface AdminSessionInfo {
  admin: {
    email: string
    sub: string
    exp: number
  }
  storage: {
    db: string
    media: boolean
    turnstile: boolean
  }
  counts: {
    leadsTotal: number
    leadsNew: number
    experience: number
    projects: number
    skills: number
    certifications: number
    education: number
    media: number
  }
}

interface Lead {
  id: string
  name: string
  email: string
  subject: string
  message: string
  status: 'NEW' | 'READ' | 'REPLIED' | 'ARCHIVED'
  notes: string | null
  country: string | null
  createdAt: string
}

type AdminTab =
  | 'overview'
  | 'leads'
  | 'settings'
  | 'media'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'certifications'
  | 'education'
  | 'system'

function MetricCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string
  value: number | string
  sub?: string
  accent?: boolean
}) {
  return (
    <div className="infra-panel rounded-xl p-5">
      <p className="mono-label">{label}</p>
      <p className={`display mt-2 text-3xl font-semibold ${accent ? 'text-accent' : 'text-ink'}`}>
        {value}
      </p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  )
}

export default function AdminPortal() {
  const { refresh: refreshPublicContent } = useSiteContent()

  // Cloudflare Access session state
  const [sessionState, setSessionState] = useState<'loading' | 'ready' | 'unauthenticated' | 'error'>('loading')
  const [sessionInfo, setSessionInfo] = useState<AdminSessionInfo | null>(null)
  const [errorMessage, setErrorMessage] = useState('')

  // Workspace Tab
  const [activeTab, setActiveTab] = useState<AdminTab>('overview')

  // Leads
  const [leads, setLeads] = useState<Lead[]>([])
  const [leadFilter, setLeadFilter] = useState<string>('ALL')
  const [expandedLead, setExpandedLead] = useState<string | null>(null)
  const [leadNotesDraft, setLeadNotesDraft] = useState<Record<string, string>>({})

  // CMS Data
  const [settings, setSettings] = useState<Record<string, string>>({ ...DEFAULT_SETTINGS })
  const [settingsSaving, setSettingsSaving] = useState(false)
  const [settingsSaved, setSettingsSaved] = useState(false)

  const [experience, setExperience] = useState<ExperienceItem[]>([])
  const [projects, setProjects] = useState<ProjectItem[]>([])
  const [skills, setSkills] = useState<SkillItem[]>([])
  const [certifications, setCertifications] = useState<CertificationItem[]>([])
  const [education, setEducation] = useState<EducationItem[]>([])
  const [media, setMedia] = useState<MediaAssetItem[]>([])

  // Active CRUD forms
  const [expForm, setExpForm] = useState<Partial<ExperienceItem> | 'new' | null>(null)
  const [projForm, setProjForm] = useState<Partial<ProjectItem> | 'new' | null>(null)
  const [skillForm, setSkillForm] = useState<Partial<SkillItem> | 'new' | null>(null)
  const [certForm, setCertForm] = useState<Partial<CertificationItem> | 'new' | null>(null)
  const [eduForm, setEduForm] = useState<Partial<EducationItem> | 'new' | null>(null)

  const importInputRef = useRef<HTMLInputElement>(null)

  const fetchAll = useCallback(async () => {
    try {
      const meRes = await fetch('/api/admin/me', {
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      })

      if (meRes.status === 401 || meRes.status === 403) {
        setSessionState('unauthenticated')
        return
      }
      if (!meRes.ok) {
        const err = await meRes.json().catch(() => ({}))
        setErrorMessage(err.error || `Admin API returned HTTP ${meRes.status}`)
        setSessionState('error')
        return
      }

      const meData = (await meRes.json()) as AdminSessionInfo
      setSessionInfo(meData)

      const reqInit: RequestInit = {
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      }

      const [lRes, stRes, pRes, eRes, skRes, cRes, edRes, mRes] = await Promise.all([
        fetch('/api/admin/leads', reqInit),
        fetch('/api/admin/settings', reqInit),
        fetch('/api/admin/cms/projects', reqInit),
        fetch('/api/admin/cms/experience', reqInit),
        fetch('/api/admin/cms/skills', reqInit),
        fetch('/api/admin/cms/certifications', reqInit),
        fetch('/api/admin/cms/education', reqInit),
        fetch('/api/admin/media', reqInit),
      ])

      const [l, st, p, e, sk, c, ed, m] = await Promise.all([
        lRes.ok ? lRes.json() : { leads: [] },
        stRes.ok ? stRes.json() : {},
        pRes.ok ? pRes.json() : [],
        eRes.ok ? eRes.json() : [],
        skRes.ok ? skRes.json() : [],
        cRes.ok ? cRes.json() : [],
        edRes.ok ? edRes.json() : [],
        mRes.ok ? mRes.json() : [],
      ])

      if (Array.isArray(l?.leads)) setLeads(l.leads)
      if (st && typeof st === 'object') setSettings({ ...DEFAULT_SETTINGS, ...st })
      if (Array.isArray(p)) setProjects(p)
      if (Array.isArray(e)) setExperience(e)
      if (Array.isArray(sk)) setSkills(sk)
      if (Array.isArray(c)) setCertifications(c)
      if (Array.isArray(ed)) setEducation(ed)
      if (Array.isArray(m)) setMedia(m)

      setSessionState('ready')
    } catch {
      setErrorMessage('Unable to reach /api/admin endpoints.')
      setSessionState('error')
    }
  }, [])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  // Generic CMS helper
  const cmsMutate = async (method: string, path: string, body?: unknown) => {
    const res = await fetch(`/api/admin${path}`, {
      method,
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
    if (res.status === 401 || res.status === 403) {
      setSessionState('unauthenticated')
      toast.error('Cloudflare Access session expired — reload to re-authenticate.')
      return false
    }
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      toast.error(typeof err.error === 'string' ? err.error : 'Save failed — check inputs')
      return false
    }
    await fetchAll()
    await refreshPublicContent()
    toast.success('Changes published to D1')
    return true
  }

  const saveSettings = async () => {
    setSettingsSaving(true)
    try {
      const entries = Object.entries(settings).map(([key, value]) => ({ key, value }))
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(entries),
      })
      if (!res.ok) throw new Error()
      setSettingsSaved(true)
      setTimeout(() => setSettingsSaved(false), 3000)
      await refreshPublicContent()
      toast.success('Site settings updated')
    } catch {
      toast.error('Failed to save settings')
    } finally {
      setSettingsSaving(false)
    }
  }

  const assignMediaToSetting = async (
    key: 'brand_logo_url' | 'profile_photo_url' | 'resume_url',
    url: string
  ) => {
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify([{ key, value: url }]),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      toast.error(err.error || 'Failed to apply media to site settings')
      return
    }
    setSettings((prev) => ({ ...prev, [key]: url }))
    await refreshPublicContent()
    toast.success(
      key === 'brand_logo_url'
        ? 'Applied as Personal Brand Icon'
        : key === 'profile_photo_url'
          ? 'Applied as Profile Photo'
          : 'Applied as Master Résumé PDF'
    )
  }

  const uploadToMediaLibrary = async (
    files: FileList | File[],
    folder: MediaFolder
  ): Promise<MediaAssetItem[]> => {
    const fileArray = Array.from(files)
    const created: MediaAssetItem[] = []
    for (const file of fileArray) {
      try {
        const optimized = await optimizeFileForCmsUpload(file, inferMimeType(file), folder)
        const res = await fetch('/api/admin/media', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            dataBase64: optimized.dataBase64,
            contentType: optimized.contentType,
            filename: optimized.filename,
            folder,
          }),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok) {
          toast.error(`${file.name}: ${data.error || 'Upload failed'}`)
          continue
        }
        created.push(data as MediaAssetItem)
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Upload failed'
        toast.error(`${file.name}: ${message}`)
      }
    }
    if (created.length > 0) {
      setMedia((prev) => [...created, ...prev])
      toast.success(
        created.length === 1
          ? `Uploaded "${created[0].filename}" to Cloudflare R2`
          : `Uploaded ${created.length} files to Cloudflare R2`
      )
    }
    return created
  }

  const uploadMedia = async (type: 'resume-pdf' | 'avatar' | 'brand-logo', file: File) => {
    const folder: MediaFolder =
      type === 'resume-pdf' ? 'documents' : type === 'brand-logo' ? 'logos' : 'photos'
    const created = await uploadToMediaLibrary([file], folder)
    if (!created[0]) return
    const key =
      type === 'resume-pdf'
        ? 'resume_url'
        : type === 'brand-logo'
          ? 'brand_logo_url'
          : 'profile_photo_url'
    await assignMediaToSetting(key, created[0].url)
  }

  const resetBrandLogo = async () => {
    await assignMediaToSetting('brand_logo_url', '/images/brand-logo-64.webp')
  }

  const updateMediaAsset = async (
    id: string,
    patch: { filename?: string; alt?: string; folder?: MediaFolder }
  ): Promise<boolean> => {
    const res = await fetch(`/api/admin/media/${id}`, {
      method: 'PATCH',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(patch),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      toast.error(data.error || 'Failed to update media details')
      return false
    }
    setMedia((prev) => prev.map((m) => (m.id === id ? (data as MediaAssetItem) : m)))
    toast.success('Media details updated')
    return true
  }

  const deleteMediaAsset = async (id: string): Promise<boolean> => {
    const res = await fetch(`/api/admin/media/${id}`, {
      method: 'DELETE',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) {
      toast.error('Failed to delete media item')
      return false
    }
    setMedia((prev) => prev.filter((m) => m.id !== id))
    toast.success('Deleted from Cloudflare R2 & D1')
    return true
  }

  const updateLead = async (id: string, patch: { status?: string; notes?: string }) => {
    const res = await fetch(`/api/admin/leads/${id}`, {
      method: 'PATCH',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(patch),
    })
    if (res.ok) {
      const updated = await res.json()
      setLeads((prev) => prev.map((l) => (l.id === id ? updated : l)))
      toast.success('Lead updated')
    }
  }

  const deleteLead = async (id: string) => {
    if (!window.confirm('Delete this lead permanently?')) return
    const res = await fetch(`/api/admin/leads/${id}`, {
      method: 'DELETE',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
    })
    if (res.ok) {
      setLeads((prev) => prev.filter((l) => l.id !== id))
      toast.success('Lead removed')
    }
  }

  const exportBackup = async () => {
    const res = await fetch('/api/admin/export', { credentials: 'same-origin' })
    if (!res.ok) return toast.error('Export failed')
    const data = await res.json()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sagarkandel-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('JSON backup downloaded')
  }

  const importBackup = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text())
      const res = await fetch('/api/admin/import', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(parsed),
      })
      if (!res.ok) throw new Error('Invalid backup format')
      await fetchAll()
      await refreshPublicContent()
      toast.success('Backup restored into Cloudflare D1')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to import backup'
      toast.error(message)
    }
  }

  const seedDefaults = async (force: boolean) => {
    if (force && !window.confirm('Overwrite all CMS entries in D1 with canonical defaults?')) {
      return
    }
    await cmsMutate('POST', '/seed-defaults', { force })
  }

  // ── Session Loading / Access Gate Feedback ──────────────────────────────────

  if (sessionState === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg px-6 py-12 text-ink">
        <div className="infra-panel w-full max-w-md rounded-2xl p-8 text-center">
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            Cloudflare Access
          </p>
          <h1 className="display mt-2 text-xl font-semibold text-ink">
            Verifying Zero Trust session…
          </h1>
          <p className="mt-2 text-xs text-muted">
            Validating Cloudflare Access JWT and connecting to D1 &amp; R2.
          </p>
        </div>
      </div>
    )
  }

  if (sessionState === 'unauthenticated' || sessionState === 'error') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg px-6 py-12 text-ink">
        <div className="w-full max-w-md space-y-5">
          <div className="infra-panel rounded-2xl p-7">
            <p className="font-mono text-xs uppercase tracking-wider text-accent">
              Cloudflare Zero Trust
            </p>
            <h1 className="display mt-2 text-2xl font-semibold text-ink">
              {sessionState === 'unauthenticated'
                ? 'Cloudflare Access session required'
                : 'Admin API unavailable'}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-2">
              {sessionState === 'unauthenticated'
                ? 'This admin console is protected exclusively by Cloudflare Access. Sign in via your Access policy to continue.'
                : errorMessage || 'Unable to verify the Cloudflare Access session against /api/admin/me.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="btn-primary text-xs"
              >
                <RefreshCw size={14} /> Reload &amp; Verify Session
              </button>
              <Link href="/" className="btn-secondary text-xs">
                Return to sagarkandel.com
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── Authenticated Admin Console (Cloudflare Access) ─────────────────────────

  const unreadLeads = leads.filter((l) => l.status === 'NEW').length

  const navItems: { id: AdminTab; label: string; icon: any; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'leads', label: 'Leads Inbox', icon: Inbox, badge: unreadLeads || undefined },
    { id: 'settings', label: 'Site Content & Theme', icon: Sliders },
    { id: 'media', label: 'Media Library (R2)', icon: Images, badge: media.length || undefined },
    { id: 'experience', label: 'Experience', icon: Briefcase, badge: experience.length || undefined },
    { id: 'projects', label: 'Projects', icon: FolderGit2, badge: projects.length || undefined },
    { id: 'skills', label: 'Skills', icon: Cpu, badge: skills.length || undefined },
    { id: 'certifications', label: 'Credentials', icon: Award, badge: certifications.length || undefined },
    { id: 'education', label: 'Education', icon: GraduationCap, badge: education.length || undefined },
    { id: 'system', label: 'System & Backup', icon: ShieldCheck },
  ]

  const filteredLeads =
    leadFilter === 'ALL' ? leads : leads.filter((l) => l.status === leadFilter)

  return (
    <div className="min-h-screen bg-bg text-ink">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-line/10 bg-[#0B0D10]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            {settings.brand_logo_url ? (
              <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg border border-line/15 bg-panel p-0.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.brand_logo_url}
                  alt="Brand icon"
                  className="h-full w-full object-contain"
                />
              </span>
            ) : (
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-accent/30 bg-panel font-mono text-[11px] font-bold text-accent">
                SK
              </span>
            )}
            <div>
              <p className="font-display text-sm font-semibold leading-none text-ink">
                Admin Control Plane
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-muted">
                Cloudflare Access · {sessionInfo?.admin.email || 'Verified'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-1.5 rounded-md border border-accent/30 bg-accent/10 px-2.5 py-1 font-mono text-xs text-accent sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              D1 + R2 Live
            </span>
            <button
              type="button"
              onClick={fetchAll}
              className="btn-ghost"
              title="Refresh data"
              aria-label="Refresh admin data"
            >
              <RefreshCw size={14} />
            </button>
            <Link href="/" target="_blank" className="btn-secondary px-3 py-1.5 text-xs">
              Live Site <ExternalLink size={12} />
            </Link>
            <a
              href="/cdn-cgi/access/logout"
              className="btn-ghost text-danger hover:text-danger"
              title="End Cloudflare Access session"
            >
              <LogOut size={14} /> <span className="hidden sm:inline">Sign out</span>
            </a>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1440px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 xl:col-span-2">
          <nav
            aria-label="Admin sections"
            className="flex gap-1.5 overflow-x-auto pb-2 lg:sticky lg:top-20 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {navItems.map((item) => {
              const Icon = item.icon
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex shrink-0 items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                    active
                      ? 'bg-panel text-ink ring-1 ring-line/15'
                      : 'text-ink-2 hover:bg-panel/60 hover:text-ink'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon size={14} className={active ? 'text-accent' : 'text-muted'} />
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span className="rounded bg-bg px-1.5 py-0.5 font-mono text-[11px] text-ink-2">
                      {item.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <main className="min-w-0 lg:col-span-9 xl:col-span-10">
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                  label="Unread Leads"
                  value={unreadLeads}
                  sub={`${leads.length} total stored in D1`}
                  accent
                />
                <MetricCard
                  label="Published Projects"
                  value={projects.filter((p) => p.published).length}
                  sub={`${projects.length} total in CMS`}
                />
                <MetricCard
                  label="Technical Skills"
                  value={skills.length}
                  sub={`${certifications.length} credentials · ${education.length} education`}
                />
                <MetricCard
                  label="R2 Media Assets"
                  value={media.length}
                  sub="Served via /media/<key> immutable cache"
                />
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                {/* Cloudflare Stack Health */}
                <div className="infra-panel rounded-xl p-6">
                  <p className="mono-label text-accent">Cloudflare Edge Backend</p>
                  <h2 className="display mt-1 text-lg font-semibold text-ink">
                    Infrastructure Status
                  </h2>
                  <dl className="mt-4 space-y-3 text-xs">
                    <div className="flex items-center justify-between border-b border-line/10 pb-2.5">
                      <dt className="flex items-center gap-2 text-ink-2">
                        <Database size={14} className="text-accent" />
                        Cloudflare D1 (sagarkandel-db)
                      </dt>
                      <dd className="font-mono text-accent">Connected</dd>
                    </div>
                    <div className="flex items-center justify-between border-b border-line/10 pb-2.5">
                      <dt className="flex items-center gap-2 text-ink-2">
                        <HardDrive size={14} className="text-accent" />
                        Cloudflare R2 (sagarkandel-media)
                      </dt>
                      <dd className="font-mono text-accent">
                        {sessionInfo?.storage.media ? 'Bound' : 'Unbound'}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between border-b border-line/10 pb-2.5">
                      <dt className="flex items-center gap-2 text-ink-2">
                        <ShieldCheck size={14} className="text-accent" />
                        Cloudflare Turnstile (Contact)
                      </dt>
                      <dd className="font-mono text-accent">
                        {sessionInfo?.storage.turnstile ? 'Enforced' : 'Secret missing'}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="flex items-center gap-2 text-ink-2">
                        <BarChart3 size={14} className="text-accent" />
                        Traffic &amp; Web Vitals
                      </dt>
                      <dd>
                        <a
                          href="https://dash.cloudflare.com/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-accent hover:underline"
                        >
                          Cloudflare Web Analytics <ExternalLink size={11} />
                        </a>
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Recent Leads */}
                <div className="infra-panel rounded-xl p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="mono-label text-accent">Recent Inquiries</p>
                      <h2 className="display mt-1 text-lg font-semibold text-ink">
                        Latest Contact Leads
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('leads')}
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      Open Inbox
                    </button>
                  </div>
                  {leads.length === 0 ? (
                    <p className="mt-5 text-xs text-muted">
                      No contact submissions stored in D1 yet.
                    </p>
                  ) : (
                    <ul className="mt-4 divide-y divide-line/10">
                      {leads.slice(0, 4).map((lead) => (
                        <li key={lead.id} className="py-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-sm font-medium text-ink">{lead.subject}</p>
                            <span className="shrink-0 font-mono text-[11px] text-accent">
                              {lead.status}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-muted">
                            {lead.name} · {lead.email}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* LEADS INBOX */}
          {activeTab === 'leads' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="display text-xl font-semibold">Leads Inbox ({filteredLeads.length})</h2>
                <div className="flex flex-wrap gap-1.5">
                  {['ALL', 'NEW', 'READ', 'REPLIED', 'ARCHIVED'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setLeadFilter(st)}
                      className={`rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
                        leadFilter === st
                          ? 'border-accent/60 bg-accent/10 text-accent'
                          : 'border-line/10 bg-panel text-muted hover:text-ink'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {filteredLeads.length === 0 ? (
                <div className="infra-panel rounded-xl p-10 text-center text-sm text-muted">
                  No leads matching filter.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredLeads.map((lead) => {
                    const open = expandedLead === lead.id
                    return (
                      <div key={lead.id} className="infra-panel rounded-xl p-5">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <button
                            type="button"
                            onClick={() => setExpandedLead(open ? null : lead.id)}
                            className="text-left"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded border px-2 py-0.5 font-mono text-[11px] ${
                                  lead.status === 'NEW'
                                    ? 'border-accent/40 bg-accent/10 text-accent'
                                    : lead.status === 'REPLIED'
                                      ? 'border-ok/30 bg-ok/10 text-ok'
                                      : 'border-line/12 bg-bg text-muted'
                                }`}
                              >
                                {lead.status}
                              </span>
                              <span className="font-display text-sm font-semibold text-ink">
                                {lead.subject}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-ink-2">
                              {lead.name} · {lead.email}
                              {lead.country ? ` · ${lead.country}` : ''} ·{' '}
                              {new Date(lead.createdAt).toLocaleString()}
                            </p>
                          </button>

                          <div className="flex items-center gap-2">
                            <select
                              aria-label={`Status for ${lead.subject}`}
                              value={lead.status}
                              onChange={(e) => updateLead(lead.id, { status: e.target.value })}
                              className="input-field py-1 font-mono text-xs"
                            >
                              <option value="NEW">NEW</option>
                              <option value="READ">READ</option>
                              <option value="REPLIED">REPLIED</option>
                              <option value="ARCHIVED">ARCHIVED</option>
                            </select>
                            <a
                              href={`mailto:${lead.email}?subject=${encodeURIComponent(`Re: ${lead.subject}`)}`}
                              className="btn-secondary px-3 py-1.5 text-xs"
                            >
                              Reply
                            </a>
                            <button
                              type="button"
                              onClick={() => deleteLead(lead.id)}
                              className="btn-ghost text-danger"
                              aria-label="Delete lead"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        {open && (
                          <div className="mt-4 space-y-3 border-t border-line/10 pt-4">
                            <p className="whitespace-pre-wrap rounded-lg border border-line/10 bg-bg/70 p-4 text-sm leading-relaxed text-ink-2">
                              {lead.message}
                            </p>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                placeholder="Private internal notes…"
                                value={leadNotesDraft[lead.id] ?? lead.notes ?? ''}
                                onChange={(e) =>
                                  setLeadNotesDraft({ ...leadNotesDraft, [lead.id]: e.target.value })
                                }
                                className="input-field text-xs"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  updateLead(lead.id, {
                                    notes: leadNotesDraft[lead.id] ?? lead.notes ?? '',
                                  })
                                }
                                className="btn-secondary shrink-0 text-xs"
                              >
                                Save Note
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* SITE CONTENT & THEME SETTINGS */}
          {activeTab === 'settings' && (
            <SettingsEditor
              settings={settings}
              mediaItems={media}
              onChange={(k, v) => setSettings((prev) => ({ ...prev, [k]: v }))}
              onSave={saveSettings}
              onUploadMedia={uploadMedia}
              onUploadToMedia={uploadToMediaLibrary}
              onAssignSetting={assignMediaToSetting}
              onResetBrandLogo={resetBrandLogo}
              saving={settingsSaving}
              savedNotice={settingsSaved}
            />
          )}

          {/* R2 MEDIA LIBRARY */}
          {activeTab === 'media' && (
            <MediaLibraryView
              items={media}
              onUpload={uploadToMediaLibrary}
              onUpdate={updateMediaAsset}
              onDelete={deleteMediaAsset}
              onAssignSetting={assignMediaToSetting}
            />
          )}

          {/* EXPERIENCE CRUD */}
          {activeTab === 'experience' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="display text-xl font-semibold">Experience ({experience.length})</h2>
                <button type="button" onClick={() => setExpForm('new')} className="btn-primary text-xs">
                  <Plus size={14} /> Add Role
                </button>
              </div>
              {expForm && (
                <ExperienceForm
                  initial={expForm === 'new' ? undefined : expForm}
                  mediaItems={media}
                  onUploadToMedia={uploadToMediaLibrary}
                  onCancel={() => setExpForm(null)}
                  onSave={async (data) => {
                    const ok =
                      expForm === 'new'
                        ? await cmsMutate('POST', '/cms/experience', data)
                        : await cmsMutate('PUT', `/cms/experience/${expForm.id}`, data)
                    if (ok) setExpForm(null)
                  }}
                />
              )}
              <div className="space-y-3">
                {experience.map((exp) => (
                  <div key={exp.id} className="infra-panel flex flex-wrap items-start justify-between gap-4 rounded-2xl p-5">
                    <div className="flex min-w-0 flex-1 items-start gap-3.5">
                      <BrandLogo name={exp.company} logoUrl={exp.logoUrl} size="md" />
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-xs text-accent">
                          {exp.startDate} — {exp.endDate || 'Present'} {exp.location ? `· ${exp.location}` : ''}
                        </p>
                        <h3 className="mt-1 font-display text-base font-semibold text-ink">
                          {exp.role} · <span className="text-ink-2">{exp.company}</span>
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs text-muted">{exp.description}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setExpForm(exp)} className="btn-secondary px-3 py-1.5 text-xs">
                        Edit &amp; Logo
                      </button>
                      <button
                        type="button"
                        onClick={() => window.confirm('Delete role?') && cmsMutate('DELETE', `/cms/experience/${exp.id}`)}
                        className="btn-ghost text-danger"
                        aria-label={`Delete ${exp.company}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PROJECTS CRUD */}
          {activeTab === 'projects' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="display text-xl font-semibold">Architecture &amp; Projects ({projects.length})</h2>
                <button type="button" onClick={() => setProjForm('new')} className="btn-primary text-xs">
                  <Plus size={14} /> Add Project
                </button>
              </div>
              {projForm && (
                <ProjectForm
                  initial={projForm === 'new' ? undefined : projForm}
                  mediaItems={media}
                  onUploadToMedia={uploadToMediaLibrary}
                  onCancel={() => setProjForm(null)}
                  onSave={async (data) => {
                    const ok =
                      projForm === 'new'
                        ? await cmsMutate('POST', '/cms/projects', data)
                        : await cmsMutate('PUT', `/cms/projects/${projForm.id}`, data)
                    if (ok) setProjForm(null)
                  }}
                />
              )}
              <div className="space-y-3">
                {projects.map((p) => (
                  <div key={p.id} className="infra-panel flex flex-wrap items-start justify-between gap-4 rounded-2xl p-5">
                    <div className="flex min-w-0 flex-1 items-start gap-3.5">
                      <BrandLogo
                        name={p.category || p.title}
                        hint={`${p.title} ${p.tech.join(' ')}`}
                        logoUrl={p.logoUrl}
                        size="md"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs text-accent">{p.category}</span>
                          {p.featured && <span className="rounded bg-accent/15 px-1.5 py-0.5 font-mono text-[11px] text-accent">Featured</span>}
                          {!p.published && <span className="rounded bg-warn/15 px-1.5 py-0.5 font-mono text-[11px] text-warn">Draft</span>}
                        </div>
                        <h3 className="mt-1 font-display text-base font-semibold text-ink">{p.title}</h3>
                        <p className="mt-1 text-xs text-ink-2">{p.description}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setProjForm(p)} className="btn-secondary px-3 py-1.5 text-xs">
                        Edit &amp; Logo
                      </button>
                      <button
                        type="button"
                        onClick={() => window.confirm('Delete project?') && cmsMutate('DELETE', `/cms/projects/${p.id}`)}
                        className="btn-ghost text-danger"
                        aria-label={`Delete ${p.title}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SKILLS CRUD */}
          {activeTab === 'skills' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="display text-xl font-semibold">Technical Skills ({skills.length})</h2>
                <button type="button" onClick={() => setSkillForm('new')} className="btn-primary text-xs">
                  <Plus size={14} /> Add Skill
                </button>
              </div>
              {skillForm && (
                <SkillForm
                  initial={skillForm === 'new' ? undefined : skillForm}
                  onCancel={() => setSkillForm(null)}
                  onSave={async (data) => {
                    const ok =
                      skillForm === 'new'
                        ? await cmsMutate('POST', '/cms/skills', data)
                        : await cmsMutate('PUT', `/cms/skills/${skillForm.id}`, data)
                    if (ok) setSkillForm(null)
                  }}
                />
              )}
              <div className="grid gap-3 md:grid-cols-2">
                {skills.map((sk) => (
                  <div key={sk.id} className="infra-panel flex items-center justify-between gap-3 rounded-2xl p-4">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-accent">{sk.category}</p>
                      <p className="truncate text-sm font-medium text-ink">{sk.name}</p>
                      <p className="font-mono text-xs text-muted">Order {sk.order}</p>
                    </div>
                    <div className="flex shrink-0 gap-1.5">
                      <button type="button" onClick={() => setSkillForm(sk)} className="btn-secondary px-2.5 py-1 text-xs">
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => cmsMutate('DELETE', `/cms/skills/${sk.id}`)}
                        className="btn-ghost text-danger"
                        aria-label={`Delete ${sk.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CERTIFICATIONS CRUD */}
          {activeTab === 'certifications' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="display text-xl font-semibold">
                  Certifications &amp; Memberships ({certifications.length})
                </h2>
                <button type="button" onClick={() => setCertForm('new')} className="btn-primary text-xs">
                  <Plus size={14} /> Add Credential
                </button>
              </div>
              {certForm && (
                <CertificationForm
                  initial={certForm === 'new' ? undefined : certForm}
                  mediaItems={media}
                  onUploadToMedia={uploadToMediaLibrary}
                  onCancel={() => setCertForm(null)}
                  onSave={async (data) => {
                    const ok =
                      certForm === 'new'
                        ? await cmsMutate('POST', '/cms/certifications', data)
                        : await cmsMutate('PUT', `/cms/certifications/${certForm.id}`, data)
                    if (ok) setCertForm(null)
                  }}
                />
              )}
              <div className="space-y-3">
                {certifications.map((c) => (
                  <div key={c.id} className="infra-panel flex flex-wrap items-start justify-between gap-4 rounded-2xl p-5">
                    <div className="flex min-w-0 flex-1 items-start gap-3.5">
                      <BrandLogo name={c.issuer} hint={c.name} logoUrl={c.logoUrl} size="md" />
                      <div className="min-w-0">
                        <p className="font-mono text-xs text-accent">
                          {c.category} · {c.issuedDate}
                        </p>
                        <h3 className="mt-1 font-display text-base font-semibold text-ink">{c.name}</h3>
                        <p className="text-xs text-ink-2">
                          {c.issuer} {c.credentialId ? `· ID: ${c.credentialId}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setCertForm(c)} className="btn-secondary px-3 py-1.5 text-xs">
                        Edit &amp; Logo
                      </button>
                      <button
                        type="button"
                        onClick={() => window.confirm('Delete credential?') && cmsMutate('DELETE', `/cms/certifications/${c.id}`)}
                        className="btn-ghost text-danger"
                        aria-label={`Delete ${c.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* EDUCATION CRUD */}
          {activeTab === 'education' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="display text-xl font-semibold">Education ({education.length})</h2>
                <button type="button" onClick={() => setEduForm('new')} className="btn-primary text-xs">
                  <Plus size={14} /> Add Education
                </button>
              </div>
              {eduForm && (
                <EducationForm
                  initial={eduForm === 'new' ? undefined : eduForm}
                  mediaItems={media}
                  onUploadToMedia={uploadToMediaLibrary}
                  onCancel={() => setEduForm(null)}
                  onSave={async (data) => {
                    const ok =
                      eduForm === 'new'
                        ? await cmsMutate('POST', '/cms/education', data)
                        : await cmsMutate('PUT', `/cms/education/${eduForm.id}`, data)
                    if (ok) setEduForm(null)
                  }}
                />
              )}
              <div className="space-y-3">
                {education.map((ed) => (
                  <div key={ed.id} className="infra-panel flex flex-wrap items-start justify-between gap-4 rounded-2xl p-5">
                    <div className="flex min-w-0 flex-1 items-start gap-3.5">
                      <BrandLogo name={ed.institution} logoUrl={ed.logoUrl} size="md" />
                      <div className="min-w-0">
                        <p className="font-mono text-xs text-accent">
                          {ed.startDate} — {ed.endDate || 'Present'}
                        </p>
                        <h3 className="mt-1 font-display text-base font-semibold text-ink">{ed.degree}</h3>
                        <p className="text-xs text-ink-2">
                          {ed.institution} {ed.location ? `· ${ed.location}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setEduForm(ed)} className="btn-secondary px-3 py-1.5 text-xs">
                        Edit &amp; Logo
                      </button>
                      <button
                        type="button"
                        onClick={() => window.confirm('Delete education entry?') && cmsMutate('DELETE', `/cms/education/${ed.id}`)}
                        className="btn-ghost text-danger"
                        aria-label={`Delete ${ed.institution}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SYSTEM & BACKUP */}
          {activeTab === 'system' && (
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Cloudflare Access Identity */}
              <div className="infra-panel space-y-4 rounded-xl p-6">
                <div className="flex items-center gap-2 text-accent">
                  <ShieldCheck size={16} />
                  <p className="mono-label text-accent">Cloudflare Zero Trust Auth</p>
                </div>
                <p className="text-xs leading-relaxed text-ink-2">
                  Admin authentication is handled exclusively by Cloudflare Access. Every request to{' '}
                  <code className="font-mono text-ink">/api/admin/*</code> verifies the signed{' '}
                  <code className="font-mono text-ink">Cf-Access-Jwt-Assertion</code> RS256 token
                  against Cloudflare Access JWKS, AUD tag, issuer, and expiry.
                </p>
                <dl className="space-y-2 rounded-lg border border-line/10 bg-bg/70 p-4 text-xs">
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted">Authenticated Email</dt>
                    <dd className="font-mono text-ink">{sessionInfo?.admin.email}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted">Session Expires</dt>
                    <dd className="font-mono text-ink">
                      {sessionInfo?.admin.exp
                        ? new Date(sessionInfo.admin.exp * 1000).toLocaleString()
                        : 'Managed by Access'}
                    </dd>
                  </div>
                </dl>
                <div>
                  <a href="/cdn-cgi/access/logout" className="btn-secondary text-xs">
                    <LogOut size={13} /> Sign out of Cloudflare Access
                  </a>
                </div>
              </div>

              {/* Backup, Restore & Defaults */}
              <div className="infra-panel space-y-5 rounded-xl p-6">
                <div className="flex items-center gap-2 text-accent">
                  <Server size={16} />
                  <p className="mono-label text-accent">D1 Data Backup &amp; Defaults</p>
                </div>
                <p className="text-xs leading-relaxed text-ink-2">
                  Export your entire website configuration, leads, and CMS tables from Cloudflare D1
                  as JSON, restore a backup, or seed missing canonical defaults.
                </p>

                <div className="flex flex-wrap gap-3">
                  <button type="button" onClick={exportBackup} className="btn-secondary text-xs">
                    <Download size={14} /> Export JSON Backup
                  </button>
                  <button
                    type="button"
                    onClick={() => importInputRef.current?.click()}
                    className="btn-secondary text-xs"
                  >
                    <Upload size={14} /> Import JSON Backup
                  </button>
                  <input
                    ref={importInputRef}
                    type="file"
                    accept="application/json"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) importBackup(f)
                      e.target.value = ''
                    }}
                  />
                </div>

                <div className="flex flex-wrap gap-3 border-t border-line/10 pt-4">
                  <button
                    type="button"
                    onClick={() => seedDefaults(false)}
                    className="btn-secondary text-xs"
                  >
                    Fill Missing Defaults
                  </button>
                  <button
                    type="button"
                    onClick={() => seedDefaults(true)}
                    className="btn-ghost border border-danger/30 text-danger hover:bg-danger/10"
                  >
                    Reset All to Canonical Defaults
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
