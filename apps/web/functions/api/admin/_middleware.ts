import type { PagesContext } from '../../_lib/types'
import { verifyCloudflareAccessJwt } from '../../_lib/access'
import { jsonResponse } from '../../_lib/db'

/**
 * Protects all /api/admin/* endpoints exclusively via Cloudflare Access JWT verification.
 * Validates RS256 signature against Cloudflare Access JWKS, AUD tag, issuer, and expiry.
 */
export async function onRequest(context: PagesContext): Promise<Response> {
  const identity = await verifyCloudflareAccessJwt(context.request, context.env)
  if (!identity) {
    return jsonResponse(
      {
        error: 'Unauthorized — a valid Cloudflare Access session is required.',
      },
      401
    )
  }

  context.data.admin = identity
  return context.next()
}
