'use client'

import { useEffect } from 'react'
import { getApiBase } from '@/lib/content'

function getSessionId(): string {
  try {
    let id = sessionStorage.getItem('sk_session')
    if (!id) {
      id = Math.random().toString(36).slice(2) + Date.now().toString(36)
      sessionStorage.setItem('sk_session', id)
    }
    return id
  } catch {
    return Math.random().toString(36).slice(2)
  }
}

export default function AnalyticsTracker() {
  useEffect(() => {
    const base = getApiBase()
    if (!base) return

    // Send at most one lightweight pageview per browser session path to avoid unnecessary API/storage writes
    const pathKey = `sk_pv_${window.location.pathname}`
    try {
      if (sessionStorage.getItem(pathKey)) return
      sessionStorage.setItem(pathKey, '1')
    } catch {
      // ignore storage restrictions
    }

    const sid = getSessionId()

    fetch(`${base}/track/pageview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        page: window.location.pathname,
        referrer: document.referrer || null,
        userAgent: navigator.userAgent,
        screenResolution: `${window.screen.width}x${window.screen.height}`,
        language: navigator.language,
        sessionId: sid,
      }),
    }).catch(() => {})
  }, [])

  return null
}
