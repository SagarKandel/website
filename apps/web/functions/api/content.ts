import type { PagesContext } from '../_lib/types'
import { readAllPublicContent, jsonResponse } from '../_lib/db'
import {
  DEFAULT_CERTIFICATIONS,
  DEFAULT_EDUCATION,
  DEFAULT_EXPERIENCES,
  DEFAULT_PROJECTS,
  DEFAULT_SETTINGS,
  DEFAULT_SKILLS,
} from '../_lib/defaults'

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const { env } = context

  if (!env.DB) {
    return jsonResponse(
      {
        settings: DEFAULT_SETTINGS,
        experience: DEFAULT_EXPERIENCES,
        skills: DEFAULT_SKILLS,
        projects: DEFAULT_PROJECTS,
        certifications: DEFAULT_CERTIFICATIONS,
        education: DEFAULT_EDUCATION,
      },
      200,
      {
        'Cache-Control': 'public, max-age=15',
        'X-Content-Source': 'defaults',
      }
    )
  }

  try {
    const payload = await readAllPublicContent(env.DB)
    return jsonResponse(payload, 200, {
      'Cache-Control': 'public, max-age=60, stale-while-revalidate=300',
      'X-Content-Source': 'd1',
    })
  } catch (err) {
    console.error('GET /api/content D1 read failed, serving safe defaults:', err)
    return jsonResponse(
      {
        settings: DEFAULT_SETTINGS,
        experience: DEFAULT_EXPERIENCES,
        skills: DEFAULT_SKILLS,
        projects: DEFAULT_PROJECTS,
        certifications: DEFAULT_CERTIFICATIONS,
        education: DEFAULT_EDUCATION,
      },
      200,
      {
        'Cache-Control': 'public, max-age=15',
        'X-Content-Source': 'fallback-defaults',
      }
    )
  }
}
