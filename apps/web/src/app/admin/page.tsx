'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import {
  Activity,
  Award,
  Briefcase,
  Cpu,
  Download,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Images,
  Inbox,
  KeyRound,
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
  getApiBase,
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

// ── Types ─────────────────────────────────────────────────────────────────────

interface Stats {
  pageViews: { total: number; today: number; week: number; month: number }
  leads: { total: number; new: number }
  resumeDownloads: { total: number; month: number }
}
interface ViewsData { date: string; views: number }
interface GeoData { country: string; count: number }
interface DeviceData { device: string; count: number }
interface BrowserData { browser: string; count: number }
interface ReferrerData { referrer: string; count: number }
interface PageData { page: string; total: number; month: number }
interface RealtimeSession {
  sessionId: string
  page: string
  lastSeen: string
  country: string | null
  device: string | null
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
    <div className="infra-panel rounded-lg p-5">
      <p className="mono-label">{label}</p>
      <p className={`display mt-2 text-3xl font-semibold ${accent ? 'text-accent' : 'text-ink'}`}>
        {value}
      </p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  )
}

function BarList({
  items,
  labelKey,
  valueKey,
}: {
  items: any[]
  labelKey: string
  valueKey: string
}) {
  const max = Math.max(...items.map((i) => i[valueKey]), 1)
  if (!items.length) {
    return <p className="text-xs text-muted">No telemetry recorded yet.</p>
  }
  return (
    <div className="space-y-2.5">
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-3 text-xs">
          <span className="w-4 text-right font-mono text-muted">{i + 1}</span>
          <span className="flex-1 truncate text-ink-2">{item[labelKey] || 'Direct / Unknown'}</span>
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-bg">
            <div
              className="h-full rounded-full bg-accent/80"
              style={{ width: `${(item[valueKey] / max) * 100}%` }}
            />
          </div>
          <span className="w-8 text-right font-mono text-ink">{item[valueKey]}</span>
        </div>
      ))}
    </div>
  )
}

export default function AdminPortal() {
  const { refresh: refreshPublicContent } = useSiteContent()

  // Connection & Auth
  const [apiBase, setApiBase] = useState<string>('')
  const [apiInput, setApiInput] = useState<string>('')
  const [apiHealth, setApiHealth] = useState<'checking' | 'ok' | 'degraded' | 'offline'>('checking')
  const [token, setToken] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)

  // Workspace Tab
  const [activeTab, setActiveTab] = useState<AdminTab>('overview')

  // Analytics & Leads
  const [stats, setStats] = useState<Stats | null>(null)
  const [views, setViews] = useState<ViewsData[]>([])
  const [geo, setGeo] = useState<GeoData[]>([])
  const [devices, setDevices] = useState<DeviceData[]>([])
  const [browsers, setBrowsers] = useState<BrowserData[]>([])
  const [referrers, setReferrers] = useState<ReferrerData[]>([])
  const [pages, setPages] = useState<PageData[]>([])
  const [realtime, setRealtime] = useState<{ count: number; sessions: RealtimeSession[] }>({
    count: 0,
    sessions: [],
  })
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

  // Security / System state
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [pwSaving, setPwSaving] = useState(false)
  const importInputRef = useRef<HTMLInputElement>(null)
  const realtimeInterval = useRef<ReturnType<typeof setInterval> | null>(null)

  // Initialize API base and check health
  const checkHealth = useCallback(async (baseUrl: string) => {
    if (!baseUrl) {
      setApiHealth('offline')
      return
    }
    setApiHealth('checking')
    try {
      const res = await fetch(`${baseUrl}/health`, { cache: 'no-store' })
      if (!res.ok) {
        setApiHealth('degraded')
        return
      }
      const data = await res.json()
      setApiHealth(data.db === 'ok' ? 'ok' : 'degraded')
    } catch {
      setApiHealth('offline')
    }
  }, [])

  useEffect(() => {
    const resolved = getApiBase()
    setApiBase(resolved)
    setApiInput(resolved)
    checkHealth(resolved)

    const savedToken = window.localStorage.getItem('sk_admin_token')
    if (savedToken) setToken(savedToken)
  }, [checkHealth])

  const authHeaders = useCallback(
    (t: string) => ({
      Authorization: `Bearer ${t}`,
      'Content-Type': 'application/json',
    }),
    []
  )

  const logout = useCallback(() => {
    window.localStorage.removeItem('sk_admin_token')
    setToken(null)
    if (realtimeInterval.current) clearInterval(realtimeInterval.current)
  }, [])

  const fetchAll = useCallback(
    async (t: string, baseUrl: string) => {
      if (!baseUrl) return
      const h = authHeaders(t)
      try {
        const [
          sRes,
          vRes,
          gRes,
          dRes,
          bRes,
          rRes,
          pgRes,
          rtRes,
          lRes,
          pRes,
          eRes,
          skRes,
          cRes,
          edRes,
          mRes,
          stRes,
        ] = await Promise.all([
          fetch(`${baseUrl}/dashboard/stats`, { headers: h }),
          fetch(`${baseUrl}/dashboard/views-over-time`, { headers: h }),
          fetch(`${baseUrl}/dashboard/geo`, { headers: h }),
          fetch(`${baseUrl}/dashboard/devices`, { headers: h }),
          fetch(`${baseUrl}/dashboard/browsers`, { headers: h }),
          fetch(`${baseUrl}/dashboard/referrers`, { headers: h }),
          fetch(`${baseUrl}/dashboard/pages`, { headers: h }),
          fetch(`${baseUrl}/dashboard/realtime`, { headers: h }),
          fetch(`${baseUrl}/dashboard/leads`, { headers: h }),
          fetch(`${baseUrl}/cms/projects`, { headers: h }),
          fetch(`${baseUrl}/cms/experience`, { headers: h }),
          fetch(`${baseUrl}/cms/skills`, { headers: h }),
          fetch(`${baseUrl}/cms/certifications`, { headers: h }),
          fetch(`${baseUrl}/cms/education`, { headers: h }),
          fetch(`${baseUrl}/cms/media`, { headers: h }),
          fetch(`${baseUrl}/settings`),
        ])

        if (sRes.status === 401) {
          logout()
          toast.error('Session expired — please sign in again.')
          return
        }

        const [
          s,
          v,
          g,
          d,
          b,
          r,
          pg,
          rt,
          l,
          p,
          e,
          sk,
          c,
          ed,
          m,
          st,
        ] = await Promise.all([
          sRes.json(),
          vRes.json(),
          gRes.json(),
          dRes.json(),
          bRes.json(),
          rRes.json(),
          pgRes.json(),
          rtRes.json(),
          lRes.json(),
          pRes.json(),
          eRes.json(),
          skRes.json(),
          cRes.json(),
          edRes.json(),
          mRes.ok ? mRes.json() : [],
          stRes.json(),
        ])

        if (!s.error) setStats(s)
        if (Array.isArray(v)) setViews(v)
        if (Array.isArray(g)) setGeo(g)
        if (Array.isArray(d)) setDevices(d)
        if (Array.isArray(b)) setBrowsers(b)
        if (Array.isArray(r)) setReferrers(r)
        if (Array.isArray(pg)) setPages(pg)
        if (rt && typeof rt.count === 'number') setRealtime(rt)
        if (Array.isArray(l?.leads)) setLeads(l.leads)
        if (Array.isArray(p)) setProjects(p)
        if (Array.isArray(e)) setExperience(e)
        if (Array.isArray(sk)) setSkills(sk)
        if (Array.isArray(c)) setCertifications(c)
        if (Array.isArray(ed)) setEducation(ed)
        if (Array.isArray(m)) setMedia(m)
        if (st && typeof st === 'object') {
          setSettings({ ...DEFAULT_SETTINGS, ...st })
        }
      } catch {
        toast.error('Unable to reach backend API.')
      }
    },
    [authHeaders, logout]
  )

  useEffect(() => {
    if (!token || !apiBase) return
    fetchAll(token, apiBase)

    realtimeInterval.current = setInterval(async () => {
      try {
        const res = await fetch(`${apiBase}/dashboard/realtime`, {
          headers: authHeaders(token),
        })
        if (res.ok) setRealtime(await res.json())
      } catch {}
    }, 30_000)

    return () => {
      if (realtimeInterval.current) clearInterval(realtimeInterval.current)
    }
  }, [token, apiBase, fetchAll, authHeaders])

  const saveApiOverride = () => {
    const cleaned = apiInput.trim().replace(/\/+$/, '')
    if (cleaned) {
      window.localStorage.setItem('sk_api_url_override', cleaned)
    } else {
      window.localStorage.removeItem('sk_api_url_override')
    }
    const resolved = getApiBase()
    setApiBase(resolved)
    checkHealth(resolved)
    toast.success(resolved ? `API endpoint set to ${resolved}` : 'Cleared API override')
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!apiBase) {
      setAuthError('No API endpoint configured. Deploy apps/api on Railway or Vercel and set NEXT_PUBLIC_API_URL (or enter it below).')
      return
    }
    setLoggingIn(true)
    setAuthError('')
    try {
      const res = await fetch(`${apiBase}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Authentication failed')
      window.localStorage.setItem('sk_admin_token', data.token)
      setToken(data.token)
      setPassword('')
      toast.success('Authenticated')
    } catch (err: any) {
      setAuthError(err?.message || 'Unable to connect to API')
    } finally {
      setLoggingIn(false)
    }
  }

  // Generic CMS helper
  const cmsMutate = async (method: string, path: string, body?: any) => {
    if (!token || !apiBase) return
    const res = await fetch(`${apiBase}/cms${path}`, {
      method,
      headers: authHeaders(token),
      body: body ? JSON.stringify(body) : undefined,
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      toast.error(typeof err.error === 'string' ? err.error : 'Save failed — check inputs')
      return false
    }
    await fetchAll(token, apiBase)
    await refreshPublicContent()
    toast.success('Changes published')
    return true
  }

  const saveSettings = async () => {
    if (!token || !apiBase) return
    setSettingsSaving(true)
    try {
      const entries = Object.entries(settings).map(([key, value]) => ({ key, value }))
      const res = await fetch(`${apiBase}/settings`, {
        method: 'PUT',
        headers: authHeaders(token),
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
    if (!token || !apiBase) return
    const res = await fetch(`${apiBase}/cms/brand-logo`, {
      method: 'DELETE',
      headers: authHeaders(token),
    })
    if (!res.ok) {
      toast.error('Failed to reset brand icon')
      return
    }
    setSettings((prev) => ({ ...prev, brand_logo_url: '' }))
    await refreshPublicContent()
    toast.success('Reverted to default brand icon')
  }

  const uploadToMediaLibrary = async (
    files: FileList | File[],
    folder: MediaFolder
  ): Promise<MediaAssetItem[]> => {
    if (!token || !apiBase) return []
    const fileArray = Array.from(files)
    const created: MediaAssetItem[] = []
    for (const file of fileArray) {
      try {
        const dataBase64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result || ''))
          reader.onerror = () => reject(new Error('Failed to read file'))
          reader.readAsDataURL(file)
        })
        const res = await fetch(`${apiBase}/cms/media`, {
          method: 'POST',
          headers: authHeaders(token),
          body: JSON.stringify({
            dataBase64,
            contentType: inferMimeType(file),
            filename: file.name,
            folder,
          }),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok) {
          toast.error(`${file.name}: ${data.error || 'Upload failed'}`)
          continue
        }
        created.push(data as MediaAssetItem)
      } catch (err: any) {
        toast.error(`${file.name}: ${err?.message || 'Upload failed'}`)
      }
    }
    if (created.length > 0) {
      setMedia((prev) => [...created, ...prev])
      toast.success(
        created.length === 1
          ? `Uploaded "${created[0].filename}" to Media Library`
          : `Uploaded ${created.length} files to Media Library`
      )
    }
    return created
  }

  const updateMediaAsset = async (
    id: string,
    patch: { filename?: string; alt?: string; folder?: MediaFolder }
  ): Promise<boolean> => {
    if (!token || !apiBase) return false
    const res = await fetch(`${apiBase}/cms/media/${id}`, {
      method: 'PATCH',
      headers: authHeaders(token),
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
    if (!token || !apiBase) return false
    const res = await fetch(`${apiBase}/cms/media/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    })
    if (!res.ok) {
      toast.error('Failed to delete media item')
      return false
    }
    setMedia((prev) => prev.filter((m) => m.id !== id))
    toast.success('Deleted from Media Library')
    return true
  }

  const assignMediaToSetting = async (
    key: 'brand_logo_url' | 'profile_photo_url' | 'resume_url',
    url: string
  ) => {
    if (!token || !apiBase) return
    const res = await fetch(`${apiBase}/settings`, {
      method: 'PUT',
      headers: authHeaders(token),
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

  const updateLead = async (id: string, patch: { status?: string; notes?: string }) => {
    if (!token || !apiBase) return
    const res = await fetch(`${apiBase}/dashboard/leads/${id}`, {
      method: 'PATCH',
      headers: authHeaders(token),
      body: JSON.stringify(patch),
    })
    if (res.ok) {
      const updated = await res.json()
      setLeads((prev) => prev.map((l) => (l.id === id ? updated : l)))
      toast.success('Lead updated')
    }
  }

  const deleteLead = async (id: string) => {
    if (!token || !apiBase || !window.confirm('Delete this lead permanently?')) return
    const res = await fetch(`${apiBase}/dashboard/leads/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    })
    if (res.ok) {
      setLeads((prev) => prev.filter((l) => l.id !== id))
      toast.success('Lead removed')
    }
  }

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token || !apiBase) return
    if (pwForm.newPassword.length < 10) {
      toast.error('New password must be at least 10 characters.')
      return
    }
    if (pwForm.newPassword !== pwForm.confirm) {
      toast.error('New passwords do not match.')
      return
    }
    setPwSaving(true)
    try {
      const res = await fetch(`${apiBase}/auth/change-password`, {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Password update failed')
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' })
      toast.success('Admin password updated')
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update password')
    } finally {
      setPwSaving(false)
    }
  }

  const exportBackup = async () => {
    if (!token || !apiBase) return
    const res = await fetch(`${apiBase}/cms/export`, { headers: authHeaders(token) })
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
    if (!token || !apiBase) return
    try {
      const parsed = JSON.parse(await file.text())
      const res = await fetch(`${apiBase}/cms/import`, {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify(parsed),
      })
      if (!res.ok) throw new Error('Invalid backup format')
      await fetchAll(token, apiBase)
      await refreshPublicContent()
      toast.success('Backup restored successfully')
    } catch (err: any) {
      toast.error(err?.message || 'Failed to import backup')
    }
  }

  const seedDefaults = async (force: boolean) => {
    if (force && !window.confirm('Overwrite all CMS entries with default 2025 resume data?')) {
      return
    }
    await cmsMutate('POST', '/seed-defaults', { force })
  }

  // ── Login Gate ──────────────────────────────────────────────────────────────

  if (!token) {
    return (
      <div className="hero-ambient flex min-h-screen items-center justify-center bg-bg px-6 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="infra-panel rounded-lg p-7 sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="mono-label text-accent">SYS.ADMIN // CONSOLE</p>
                <h1 className="display mt-1 text-2xl font-semibold text-ink">
                  Portfolio Admin
                </h1>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider ${
                  apiHealth === 'ok'
                    ? 'border-ok/30 bg-ok/10 text-ok'
                    : apiHealth === 'checking'
                    ? 'border-line/15 bg-bg text-muted'
                    : 'border-warn/30 bg-warn/10 text-warn'
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {apiHealth === 'ok'
                  ? 'API Online'
                  : apiHealth === 'checking'
                  ? 'Checking…'
                  : 'API Offline'}
              </span>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="admin-email" className="mono-label mb-1.5 block">Admin Email</label>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter admin email"
                  className="input-field"
                />
              </div>
              <div>
                <label htmlFor="admin-password" className="mono-label mb-1.5 block">Password</label>
                <input
                  id="admin-password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="input-field"
                />
              </div>

              {authError && (
                <p role="alert" className="rounded border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="btn-primary w-full disabled:opacity-60"
              >
                {loggingIn ? 'Authenticating…' : 'Sign in to Console'}
              </button>
            </form>

            {/* Local development API endpoint override only — stripped from production UI */}
            {process.env.NODE_ENV !== 'production' && (
              <div className="mt-6 border-t border-line/10 pt-5">
                <label htmlFor="admin-api-override" className="mono-label mb-1.5 block">
                  Local Dev API Endpoint Override
                </label>
                <div className="flex gap-2">
                  <input
                    id="admin-api-override"
                    type="url"
                    value={apiInput}
                    onChange={(e) => setApiInput(e.target.value)}
                    placeholder="http://localhost:4000"
                    className="input-field font-mono text-xs"
                  />
                  <button
                    type="button"
                    onClick={saveApiOverride}
                    className="btn-secondary shrink-0 px-3 text-xs"
                  >
                    Apply
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="text-center">
            <Link href="/" className="text-xs text-muted transition-colors hover:text-ink">
              ← Return to sagarkandel.com
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // ── Authenticated Admin Console ─────────────────────────────────────────────

  const navItems: { id: AdminTab; label: string; icon: any; badge?: number }[] = [
    { id: 'overview', label: 'Overview & Traffic', icon: Activity },
    { id: 'leads', label: 'Leads Inbox', icon: Inbox, badge: stats?.leads.new || undefined },
    { id: 'settings', label: 'Site Content & Theme', icon: Sliders },
    { id: 'media', label: 'Media Library', icon: Images, badge: media.length || undefined },
    { id: 'experience', label: 'Experience', icon: Briefcase, badge: experience.length || undefined },
    { id: 'projects', label: 'Projects', icon: FolderGit2, badge: projects.length || undefined },
    { id: 'skills', label: 'Skills', icon: Cpu, badge: skills.length || undefined },
    { id: 'certifications', label: 'Certifications', icon: Award, badge: certifications.length || undefined },
    { id: 'education', label: 'Education', icon: GraduationCap, badge: education.length || undefined },
    { id: 'system', label: 'System & Security', icon: ShieldCheck },
  ]

  const filteredLeads =
    leadFilter === 'ALL' ? leads : leads.filter((l) => l.status === leadFilter)

  const maxView = Math.max(...views.map((v) => v.views), 1)

  return (
    <div className="min-h-screen bg-surface text-ink">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            {settings.brand_logo_url ? (
              <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-xl border border-black/[0.08] bg-white p-0.5 shadow-2xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.brand_logo_url}
                  alt="Brand icon"
                  className="h-full w-full object-contain"
                />
              </span>
            ) : (
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink font-display text-[11px] font-bold text-white">
                SK
              </span>
            )}
            <div>
              <p className="font-display text-sm font-semibold leading-none text-ink">
                Admin Control Plane
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-muted">
                {apiBase || 'Not connected'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-1.5 rounded border border-ok/25 bg-ok/10 px-2.5 py-1 font-mono text-[11px] text-ok sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-ok" />
              {realtime.count} live
            </span>
            <button
              type="button"
              onClick={() => fetchAll(token, apiBase)}
              className="btn-ghost"
              title="Refresh data"
            >
              <RefreshCw size={14} />
            </button>
            <Link href="/" target="_blank" className="btn-secondary px-3 py-1.5 text-xs">
              Live Site <ExternalLink size={12} />
            </Link>
            <button type="button" onClick={logout} className="btn-ghost text-danger hover:text-danger">
              <LogOut size={14} /> <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1440px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 xl:col-span-2">
          <nav className="flex gap-1.5 overflow-x-auto pb-2 lg:sticky lg:top-20 lg:flex-col lg:overflow-visible lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex shrink-0 items-center justify-between gap-2.5 rounded-md px-3 py-2 text-left text-xs font-medium transition-colors ${
                    active
                      ? 'bg-panel text-ink ring-1 ring-line/15'
                      : 'text-ink-2 hover:bg-surface hover:text-ink'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon size={14} className={active ? 'text-accent' : 'text-muted'} />
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span className="rounded bg-bg px-1.5 py-0.5 font-mono text-[10px] text-ink-2">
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
          {/* OVERVIEW & TRAFFIC */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                  label="Active Visitors (5m)"
                  value={realtime.count}
                  sub="Auto-refreshes every 30s"
                  accent
                />
                <MetricCard
                  label="Page Views"
                  value={stats?.pageViews.total ?? 0}
                  sub={`Today: ${stats?.pageViews.today ?? 0} · 7d: ${stats?.pageViews.week ?? 0} · 30d: ${stats?.pageViews.month ?? 0}`}
                />
                <MetricCard
                  label="Contact Leads"
                  value={stats?.leads.total ?? 0}
                  sub={`${stats?.leads.new ?? 0} unread`}
                />
                <MetricCard
                  label="Résumé Views / Downloads"
                  value={stats?.resumeDownloads.total ?? 0}
                  sub={`Last 30 days: ${stats?.resumeDownloads.month ?? 0}`}
                />
              </div>

              {/* 30-day traffic bar chart */}
              <div className="infra-panel rounded-lg p-6">
                <div className="mb-4 flex items-center justify-between">
                  <p className="mono-label text-accent">Page Views — Last 30 Days</p>
                  <span className="font-mono text-xs text-muted">Peak: {maxView}/day</span>
                </div>
                <div className="flex h-36 items-end gap-1">
                  {views.map((v) => (
                    <div
                      key={v.date}
                      title={`${v.date}: ${v.views} views`}
                      className="group relative flex flex-1 flex-col items-center justify-end"
                      style={{ height: '100%' }}
                    >
                      <div
                        className="w-full rounded-t bg-accent/70 transition-colors group-hover:bg-accent"
                        style={{
                          height: `${Math.max((v.views / maxView) * 100, v.views > 0 ? 6 : 2)}%`,
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="infra-panel rounded-lg p-6">
                  <p className="mono-label mb-4 text-accent">Top Pages</p>
                  <BarList items={pages} labelKey="page" valueKey="total" />
                </div>
                <div className="infra-panel rounded-lg p-6">
                  <p className="mono-label mb-4 text-accent">Top Referrers</p>
                  <BarList items={referrers} labelKey="referrer" valueKey="count" />
                </div>
                <div className="infra-panel rounded-lg p-6">
                  <p className="mono-label mb-4 text-accent">Top Countries</p>
                  <BarList items={geo} labelKey="country" valueKey="count" />
                </div>
                <div className="infra-panel rounded-lg p-6">
                  <p className="mono-label mb-4 text-accent">Devices & Browsers</p>
                  <div className="space-y-5">
                    <BarList items={devices} labelKey="device" valueKey="count" />
                    <div className="border-t border-line/10 pt-4">
                      <BarList items={browsers} labelKey="browser" valueKey="count" />
                    </div>
                  </div>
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
                      className={`rounded border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                        leadFilter === st
                          ? 'border-accent/60 bg-accent/10 text-accent'
                          : 'border-line/10 bg-surface text-muted hover:text-ink'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {filteredLeads.length === 0 ? (
                <div className="infra-panel rounded-lg p-10 text-center text-sm text-muted">
                  No leads matching filter.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredLeads.map((lead) => {
                    const open = expandedLead === lead.id
                    return (
                      <div key={lead.id} className="infra-panel rounded-lg p-5">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <button
                            type="button"
                            onClick={() => setExpandedLead(open ? null : lead.id)}
                            className="text-left"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded border px-2 py-0.5 font-mono text-[10px] ${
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
                            <p className="whitespace-pre-wrap rounded border border-line/10 bg-bg/70 p-4 text-sm leading-relaxed text-ink-2">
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

          {/* WORDPRESS-STYLE MEDIA LIBRARY */}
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
                        ? await cmsMutate('POST', '/experience', data)
                        : await cmsMutate('PUT', `/experience/${expForm.id}`, data)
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
                        Edit & Logo
                      </button>
                      <button
                        type="button"
                        onClick={() => window.confirm('Delete role?') && cmsMutate('DELETE', `/experience/${exp.id}`)}
                        className="btn-ghost text-danger"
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
                <h2 className="display text-xl font-semibold">Architecture & Projects ({projects.length})</h2>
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
                        ? await cmsMutate('POST', '/projects', data)
                        : await cmsMutate('PUT', `/projects/${projForm.id}`, data)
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
                          <span className="font-mono text-[11px] text-accent">{p.category}</span>
                          {p.featured && <span className="rounded bg-accent/15 px-1.5 py-0.5 font-mono text-[10px] text-accent">Featured</span>}
                          {!p.published && <span className="rounded bg-warn/15 px-1.5 py-0.5 font-mono text-[10px] text-warn">Draft</span>}
                        </div>
                        <h3 className="mt-1 font-display text-base font-semibold text-ink">{p.title}</h3>
                        <p className="mt-1 text-xs text-ink-2">{p.description}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setProjForm(p)} className="btn-secondary px-3 py-1.5 text-xs">
                        Edit & Logo
                      </button>
                      <button
                        type="button"
                        onClick={() => window.confirm('Delete project?') && cmsMutate('DELETE', `/projects/${p.id}`)}
                        className="btn-ghost text-danger"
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
                        ? await cmsMutate('POST', '/skills', data)
                        : await cmsMutate('PUT', `/skills/${skillForm.id}`, data)
                    if (ok) setSkillForm(null)
                  }}
                />
              )}
              <div className="grid gap-3 md:grid-cols-2">
                {skills.map((sk) => (
                  <div key={sk.id} className="infra-panel flex items-center justify-between gap-3 rounded-2xl p-4">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-accent">{sk.category}</p>
                      <p className="truncate text-sm font-medium text-ink">{sk.name}</p>
                      <p className="font-mono text-xs text-muted">Order {sk.order}</p>
                    </div>
                    <div className="flex shrink-0 gap-1.5">
                      <button type="button" onClick={() => setSkillForm(sk)} className="btn-secondary px-2.5 py-1 text-xs">
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => cmsMutate('DELETE', `/skills/${sk.id}`)}
                        className="btn-ghost text-danger"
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
                  Certifications & Honours ({certifications.length})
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
                        ? await cmsMutate('POST', '/certifications', data)
                        : await cmsMutate('PUT', `/certifications/${certForm.id}`, data)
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
                        <p className="font-mono text-[11px] text-accent">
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
                        Edit & Logo
                      </button>
                      <button
                        type="button"
                        onClick={() => window.confirm('Delete credential?') && cmsMutate('DELETE', `/certifications/${c.id}`)}
                        className="btn-ghost text-danger"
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
                        ? await cmsMutate('POST', '/education', data)
                        : await cmsMutate('PUT', `/education/${eduForm.id}`, data)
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
                        Edit & Logo
                      </button>
                      <button
                        type="button"
                        onClick={() => window.confirm('Delete education entry?') && cmsMutate('DELETE', `/education/${ed.id}`)}
                        className="btn-ghost text-danger"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SYSTEM & SECURITY */}
          {activeTab === 'system' && (
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Rotate Admin Password */}
              <div className="infra-panel rounded-lg p-6">
                <div className="mb-4 flex items-center gap-2 text-accent">
                  <KeyRound size={16} />
                  <p className="mono-label text-accent">Rotate Admin Password</p>
                </div>
                <form onSubmit={changePassword} className="space-y-3.5">
                  <div>
                    <label className="mono-label mb-1 block">Current Password</label>
                    <input
                      type="password"
                      required
                      value={pwForm.currentPassword}
                      onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mono-label mb-1 block">New Password (min 10 chars)</label>
                    <input
                      type="password"
                      required
                      minLength={10}
                      value={pwForm.newPassword}
                      onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mono-label mb-1 block">Confirm New Password</label>
                    <input
                      type="password"
                      required
                      minLength={10}
                      value={pwForm.confirm}
                      onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <button type="submit" disabled={pwSaving} className="btn-primary text-xs">
                    {pwSaving ? 'Updating…' : 'Update Password'}
                  </button>
                </form>
              </div>

              {/* Backup, Restore & Defaults */}
              <div className="infra-panel space-y-5 rounded-lg p-6">
                <div className="flex items-center gap-2 text-accent">
                  <Server size={16} />
                  <p className="mono-label text-accent">Data Backup & Defaults</p>
                </div>
                <p className="text-xs leading-relaxed text-ink-2">
                  Export your entire website configuration and CMS tables as JSON, restore a backup, or re-populate missing 2025 resume defaults without losing custom edits.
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
                    Reset All to 2025 Resume Defaults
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
