# Cloudflare Pages, D1, R2, Turnstile & Access Setup

All layers of `sagarkandel.com` run natively on Cloudflare (free tier).

## 1. Domains & Redirects
- `sagarkandel.com` — Primary Cloudflare Pages custom domain (`website` project).
- `www.sagarkandel.com/*` → `https://sagarkandel.com/${1}` — 301 Redirect Rule preserving query string.
- `sagar-kandel.com.np` → `https://sagarkandel.com` — 301 Redirect Rule.

## 2. Cloudflare Pages (`apps/web`)
Connected to `SagarKandel/website` (`main` branch):
- **Root directory:** `apps/web`
- **Build command:** `npm install && npm run build`
- **Build output directory:** `out`
- **Pages Functions:** automatically built from `apps/web/functions/`

## 3. Bound Cloudflare Resources (Production + Preview)
- **D1 Database (`env.DB`):** `sagarkandel-db` (`75471dc6-a7d9-419b-962d-6d545b6e7b68`, Oceania)
- **R2 Bucket (`env.MEDIA`):** `sagarkandel-media` (Oceania, private — served via `/media/<key>`)
- **Secret (`env.TURNSTILE_SECRET_KEY`):** Turnstile widget secret for `POST /api/contact`
- **Optional Email Notification:** `env.EMAIL_WORKER_URL` + `env.EMAIL_WORKER_SECRET` for Cloudflare Email Worker alerts

## 4. Cloudflare Access (`Portfolio Admin`)
Protects `/admin*` and `/api/admin*` on `sagarkandel.com`, `website-co1.pages.dev`, and `*.website-co1.pages.dev`.
- Pages Functions middleware (`apps/web/functions/api/admin/_middleware.ts`) verifies the `Cf-Access-Jwt-Assertion` RS256 signature against `https://sagarkandel.cloudflareaccess.com/cdn-cgi/access/certs`, AUD tag, issuer, and expiry.

## 5. D1 Migrations & Local Development
```bash
cd apps/web
npx wrangler d1 migrations apply sagarkandel-db --local
npx wrangler d1 migrations apply sagarkandel-db --remote
```

## 6. SSL/TLS & Security Headers
- SSL/TLS Mode: **Full (strict)**, Always Use HTTPS: **ON**
- Security headers (HSTS, strict CSP, `X-Frame-Options`, `noindex` on `/admin/*`) are deployed via `apps/web/public/_headers`.
