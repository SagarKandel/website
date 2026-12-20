import type { MetadataRoute } from 'next'
import { CASE_STUDIES } from '@/lib/caseStudies'

const SITE_URL = 'https://sagarkandel.com'

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/resume/`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
  ]

  const projectRoutes: MetadataRoute.Sitemap = CASE_STUDIES.map((cs) => ({
    url: `${SITE_URL}/projects/${cs.slug}/`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.8,
  }))

  return [...staticRoutes, ...projectRoutes]
}
