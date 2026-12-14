# Deployment

| Piece     | Host                         | Cost | Deploys on            |
|-----------|------------------------------|------|-----------------------|
| Frontend  | Cloudflare Pages (`apps/web`) | Free | push to `main`        |
| API       | Render (`apps/api`, `render.yaml`) | Free | push to `main` touching `apps/api` |
| Database  | Neon or Supabase Postgres    | Free | —                     |
| Keep-alive| GitHub Actions (`.github/workflows/keepalive.yml`) | Free | every 10 min |

## Database

Any Postgres works — only `DATABASE_URL` matters. Tables are created automatically
on API start (`prisma db push`), and the admin account is created on first start
from `ADMIN_EMAIL` / `ADMIN_PASSWORD` if none exists.

- **Neon** (recommended — never permanently pauses): create a project, copy the
  *direct* (non-pooled) connection string.
- **Supabase**: use the *session pooler* string (port 5432). URL-encode special
  characters in the password (`&` → `%26`, `^` → `%5E`, `@` → `%40`).

## API on Render

1. render.com → **New → Blueprint** → pick `SagarKandel/website` (reads `render.yaml`).
2. When prompted, fill `DATABASE_URL` and `ADMIN_PASSWORD`.
3. Optional email notifications for contact-form leads: add `SMTP_HOST`,
   `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `NOTIFY_EMAIL` in the service's Environment tab.
4. Check `https://<service>.onrender.com/health` returns `{"status":"ok","db":"ok"}`.

If the service URL isn't `https://sagarkandel-api.onrender.com`, set a GitHub repo
variable `API_URL` to it (Settings → Secrets and variables → Actions → Variables)
so the keep-alive pings the right place.

## Frontend on Cloudflare Pages

Root directory `apps/web`, build `npm install && npm run build`, output `out`.
Environment variable: `NEXT_PUBLIC_API_URL=<Render URL>`. Env changes only apply
to a *new* build — push a commit rather than using "Retry deployment".

## Checks

- [ ] `sagarkandel.com` loads
- [ ] `<api>/health` → `{"status":"ok","db":"ok"}`
- [ ] `sagarkandel.com/admin` login works
- [ ] Contact form creates a lead in admin
- [ ] Settings tab edits show on the homepage after refresh
