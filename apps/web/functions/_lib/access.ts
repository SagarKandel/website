import type { AdminIdentity, PagesEnv } from './types'

const DEFAULT_TEAM_DOMAIN = 'sagarkandel.cloudflareaccess.com'
const DEFAULT_AUD_TAG =
  'd88fffc24046e2ff714a9f69795b84dd335b7fe6ba44af0fce7ff8594aa06e7f'

interface JwkKey extends JsonWebKey {
  kid?: string
  alg?: string
  use?: string
}

interface JwksResponse {
  keys?: JwkKey[]
}

interface CachedJwks {
  fetchedAt: number
  keys: Map<string, CryptoKey>
}

const JWKS_TTL_MS = 10 * 60 * 1000
let jwksCache: CachedJwks | null = null

function base64UrlToUint8Array(input: string): Uint8Array<ArrayBuffer> {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (input.length % 4)) % 4)
  const raw = atob(padded)
  const bytes = new Uint8Array(new ArrayBuffer(raw.length))
  for (let i = 0; i < raw.length; i++) {
    bytes[i] = raw.charCodeAt(i)
  }
  return bytes
}

function decodeJsonPart<T>(part: string): T | null {
  try {
    const bytes = base64UrlToUint8Array(part)
    const text = new TextDecoder().decode(bytes)
    return JSON.parse(text) as T
  } catch {
    return null
  }
}

async function fetchJwks(teamDomain: string, forceRefresh = false): Promise<Map<string, CryptoKey>> {
  const now = Date.now()
  if (!forceRefresh && jwksCache && now - jwksCache.fetchedAt < JWKS_TTL_MS) {
    return jwksCache.keys
  }

  const certsUrl = `https://${teamDomain}/cdn-cgi/access/certs`
  const res = await fetch(certsUrl, {
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) {
    throw new Error(`Failed to fetch Cloudflare Access JWKS (${res.status})`)
  }

  const body = (await res.json()) as JwksResponse
  const map = new Map<string, CryptoKey>()

  for (const jwk of body.keys || []) {
    if (!jwk.kid || jwk.kty !== 'RSA') continue
    try {
      const key = await crypto.subtle.importKey(
        'jwk',
        jwk,
        { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
        false,
        ['verify']
      )
      map.set(jwk.kid, key)
    } catch {
      // Skip unsupported JWK entries cleanly
    }
  }

  jwksCache = { fetchedAt: now, keys: map }
  return map
}

function audienceMatches(aud: unknown, expectedAud: string): boolean {
  if (typeof aud === 'string') return aud === expectedAud
  if (Array.isArray(aud)) return aud.includes(expectedAud)
  return false
}

/**
 * Verifies the Cf-Access-Jwt-Assertion header against Cloudflare Access JWKS,
 * checking RS256 signature, audience (AUD), issuer (Team Domain), and expiry.
 */
export async function verifyCloudflareAccessJwt(
  request: Request,
  env: PagesEnv
): Promise<AdminIdentity | null> {
  const token = request.headers.get('Cf-Access-Jwt-Assertion')?.trim()
  if (!token) return null

  const parts = token.split('.')
  if (parts.length !== 3) return null

  const [headerB64, payloadB64, sigB64] = parts
  const header = decodeJsonPart<{ alg?: string; kid?: string }>(headerB64)
  const payload = decodeJsonPart<{
    aud?: string | string[]
    iss?: string
    exp?: number
    nbf?: number
    sub?: string
    email?: string
  }>(payloadB64)

  if (!header || !payload) return null
  if (header.alg !== 'RS256' || !header.kid) return null

  const teamDomain = (env.CF_ACCESS_TEAM_DOMAIN || DEFAULT_TEAM_DOMAIN).trim().replace(/^https?:\/\//, '').replace(/\/+$/, '')
  const expectedAud = (env.CF_ACCESS_AUD || DEFAULT_AUD_TAG).trim()
  const expectedIssuer = `https://${teamDomain}`

  if (!audienceMatches(payload.aud, expectedAud)) return null
  if (payload.iss !== expectedIssuer) return null

  const nowSec = Math.floor(Date.now() / 1000)
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) return null
  if (typeof payload.nbf === 'number' && payload.nbf > nowSec + 60) return null

  try {
    let keys = await fetchJwks(teamDomain, false)
    let key = keys.get(header.kid)
    if (!key) {
      // Refresh once on kid miss in case Cloudflare rotated Access signing keys
      keys = await fetchJwks(teamDomain, true)
      key = keys.get(header.kid)
    }
    if (!key) return null

    const signingInput = new TextEncoder().encode(`${headerB64}.${payloadB64}`)
    const signature = base64UrlToUint8Array(sigB64)
    const valid = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      key,
      signature,
      signingInput
    )
    if (!valid) return null

    return {
      email: typeof payload.email === 'string' && payload.email ? payload.email : 'access-admin',
      sub: typeof payload.sub === 'string' && payload.sub ? payload.sub : 'access-user',
      exp: payload.exp,
    }
  } catch (err) {
    console.error('Cloudflare Access JWT verification failed:', err)
    return null
  }
}
