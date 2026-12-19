# Deployment Guide

| Layer | Host | Auto-deploys on |
| :--- | :--- | :--- |
| **Frontend** (`apps/web`) | **Cloudflare Pages** (`sagarkandel.com`) | Push to `main` |
| **Backend API** (`apps/api`) | **Railway** (recommended) or **Vercel** | Push to `main` |
| **Database** | **PostgreSQL** (Railway managed Postgres, Neon, or Supabase) | — |

> **Security:** Never commit `.env` files, database connection strings, JWT secrets, or admin passwords to git. Always inject them through your host's encrypted Environment Variables panel.

---

## 1. Frontend on Cloudflare Pages (`sagarkandel.com`)

Already connected to `SagarKandel/website` (`main`):

- **Root directory:** `apps/web`
- **Build command:** `npm install && npm run build`
- **Output directory:** `out`
- **Environment variable:** `NEXT_PUBLIC_API_URL=https://<your-railway-or-vercel-api-url>`

> Cloudflare Pages bakes `NEXT_PUBLIC_API_URL` at build time. After adding or changing it, trigger a new deployment so the live bundle picks it up.

---

## 2. Backend API + Postgres on Railway (Recommended)

1. In [Railway](https://railway.app), click **New Project → Deploy from GitHub repo** and pick `SagarKandel/website`.
2. Add a **PostgreSQL** database service to the same Railway project.
3. On the API service:
   - Set **Root Directory** to `apps/api` (Railway reads `apps/api/railway.toml`).
   - Add Environment Variables:
     - `DATABASE_URL` → reference your Railway Postgres `${{Postgres.DATABASE_URL}}`
     - `JWT_SECRET` → generate a 64-char random hex secret (`openssl rand -hex 32`)
     - `ADMIN_EMAIL` → `admin@sagarkandel.com` (or your preferred email)
     - `ADMIN_PASSWORD` → strong password (min 10 characters)
     - `FRONTEND_URL` → `https://sagarkandel.com`
     - `NODE_ENV` → `production`
     - *(Optional email alerts)* `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `NOTIFY_EMAIL`
4. Generate a public domain on Railway (or map `api.sagarkandel.com` via Cloudflare DNS CNAME).
5. On first boot, the API automatically:
   - Runs `prisma db push` to create all tables
   - Creates your admin account (only if no admin exists yet)
   - Seeds your 2025 resume data into empty CMS tables so `/admin` is immediately editable
6. Verify `https://<api-domain>/health` returns `{"status":"ok","db":"ok"}`.
7. Set `NEXT_PUBLIC_API_URL=https://<api-domain>` in Cloudflare Pages and redeploy (you can also test it immediately inside `sagarkandel.com/admin` using the endpoint box).

---

## 3. Alternative: Backend API on Vercel

`apps/api/vercel.json` and `apps/api/api/index.ts` are ready for Vercel Serverless:

1. Import `SagarKandel/website` in Vercel with **Root Directory** set to `apps/api`.
2. Connect an external PostgreSQL database (Neon or Supabase) and run `npx prisma db push` once locally or via CI against `DATABASE_URL`.
3. Add the same environment variables (`DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `FRONTEND_URL`, `NODE_ENV=production`).

---

## 4. Post-Deploy Verification Checklist

- [ ] `https://sagarkandel.com` loads the dark infrastructure portfolio
- [ ] `https://sagarkandel.com/resume` renders the print-ready résumé
- [ ] `https://<api-domain>/health` returns `{"status":"ok","db":"ok"}`
- [ ] `https://sagarkandel.com/admin` logs in and shows all CMS tabs pre-populated
- [ ] Edits in `/admin` (Site Content, Theme Accent, Experience, Skills, Projects, Certifications, Education) reflect on `sagarkandel.com` on refresh
- [ ] Contact form creates a lead visible in `/admin → Leads Inbox`
- [ ] Rotate password or download a JSON backup from `/admin → System & Security`
