const isDev = process.env.NODE_ENV === 'development'

// Live site that serves the Cloudflare Pages Functions (/api, backed by D1)
// and the uploaded media (/media, backed by R2). `next dev` can't run those,
// so in development only we proxy them to production to show the real content.
const LIVE_ORIGIN = 'https://sagarkandel.com'

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export for Cloudflare Pages. Rewrites can't be combined with it,
  // so it is only set outside development.
  ...(isDev ? {} : { output: 'export' }),
  trailingSlash: true,
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'github.com' },
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
    ],
  },
}

if (isDev) {
  nextConfig.rewrites = async () => [
    // /api/admin/* is behind Cloudflare Access, so it is deliberately not
    // proxied: those calls 404 locally instead of failing against production.
    { source: '/api/:path((?!admin(?:/|$)).*)', destination: `${LIVE_ORIGIN}/api/:path` },
    { source: '/media/:path*', destination: `${LIVE_ORIGIN}/media/:path*` },
  ]
}

module.exports = nextConfig
