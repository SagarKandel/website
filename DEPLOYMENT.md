# Deployment Architecture

| Layer | Host | URL |
| :--- | :--- | :--- |
| **Frontend** (`apps/web`) | **Cloudflare Pages** (auto-deploys on `main`) | `https://sagarkandel.com` |
| **Secondary Domain** | **Cloudflare DNS → 301 Redirect** | `https://sagar-kandel.com.np` → `https://sagarkandel.com` |
| **Backend API** (`apps/api`) | **Vercel Serverless** (`syd1` Sydney) | `https://api.sagarkandel.com` |
| **Private Data Store** | **Vercel Private Blob** (`syd1`) + AES-256-GCM encryption for auth & leads | Private (server-token only) |

> **Security:** Zero credentials, tokens, or database secrets exist in git. All secrets (`BLOB_READ_WRITE_TOKEN`, `JWT_SECRET`, `DATA_ENCRYPTION_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`) live exclusively in Vercel Encrypted Environment Variables.

---

## Redeploying Changes

- **Frontend (`apps/web`)**: Push to `main` — Cloudflare Pages rebuilds and deploys `https://sagarkandel.com` automatically (default API URL is `https://api.sagarkandel.com`).
- **Backend (`apps/api`)**: Redeploy via Vercel (or link `SagarKandel/website` with Root Directory `apps/api` in the Vercel project settings for automatic git deploys).

## Optional SMTP Email Alerts

To enable email notifications on contact form submissions, add these encrypted environment variables in **Vercel → `sagarkandel-api` → Settings → Environment Variables**:
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `NOTIFY_EMAIL`

Without SMTP configured, all leads are still saved encrypted in your private store and managed inside `https://sagarkandel.com/admin`.
