# Deployment Architecture

| Layer | Service | Endpoint / Binding |
| :--- | :--- | :--- |
| **Frontend** (`apps/web`) | **Cloudflare Pages** (Next.js static export, auto-deploys on `main`) | `https://sagarkandel.com` |
| **Edge API** (`apps/web/functions/`) | **Cloudflare Pages Functions** | `/api/content`, `/api/contact`, `/api/admin/*`, `/media/*` |
| **Database** | **Cloudflare D1** (`sagarkandel-db`, Oceania) | `env.DB` |
| **Media Storage** | **Cloudflare R2** (`sagarkandel-media`, Oceania, private) | `env.MEDIA` → `/media/<key>` |
| **Bot Protection** | **Cloudflare Turnstile** (Managed widget + server `siteverify`) | `env.TURNSTILE_SECRET_KEY` |
| **Admin Authentication** | **Cloudflare Access** (`Portfolio Admin`, RS256 JWT verification) | `/admin*`, `/api/admin*` |
| **Analytics** | **Cloudflare Web Analytics** | Cloudflare Dashboard |
| **Secondary Domains** | **Cloudflare Redirect Rules (301)** | `www.sagarkandel.com`, `sagar-kandel.com.np` → `https://sagarkandel.com` |

> **Security:** Zero secrets or API keys are committed to git or bundled into frontend JavaScript. `TURNSTILE_SECRET_KEY` lives exclusively in Cloudflare Pages Secrets, R2 stays private behind `/media/<key>`, and `/api/admin/*` verifies `Cf-Access-Jwt-Assertion` cryptographically on every request.

---

## Deploying Changes

Push or merge to `main` — Cloudflare Pages automatically builds `apps/web` (`out/`) and deploys `apps/web/functions/`.

## Applying D1 Migrations

The runtime auto-bootstraps tables idempotently on first request, and you can also apply the SQL migration explicitly with Wrangler:

```bash
cd apps/web
npx wrangler d1 migrations apply sagarkandel-db --remote
```

## Optional Email Notifications (Cloudflare Email Workers)

To send email notifications on contact form submission, set `EMAIL_WORKER_URL` (and optionally `EMAIL_WORKER_SECRET`) in Cloudflare Pages environment variables pointing to a Cloudflare Email Worker. Without it, all leads are stored in D1 and managed in `/admin`.
