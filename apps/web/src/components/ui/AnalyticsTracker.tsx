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

    const heartbeat = () => {
      fetch(`${base}/track/heartbeat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: sid, page: window.location.pathname }),
      }).catch(() => {})
    }

    heartbeat()
    const interval = setInterval(heartbeat, 30_000)
    return () => clearInterval(interval)
  }, [])

  return null
}
