# Sagar Kandel — Network & Systems Engineer Portfolio

Full-stack personal portfolio, dynamic ATS-clean résumé (`/resume`), and self-managed web admin control plane (`/admin`) built in a sleek dark infrastructure aesthetic.

## Architecture

```
website/
├── apps/
│   ├── web/        → Next.js 14 static export → Cloudflare Pages (sagarkandel.com)
│   └── api/        → Hardened Express + Prisma + PostgreSQL API → Railway / Vercel
└── .github/
    └── workflows/  → CI build verification & optional API keep-alive
```

## Highlights

- **Dark Infrastructure Design System:** Precision obsidian palette (`Space Grotesk` + `Inter` + `JetBrains Mono`), interactive Infrastructure Stack layer inspector, filterable proficiency matrix, expandable architecture case studies, copyable credential IDs, and print-to-PDF `/resume`.
- **Full Web Admin Control Plane (`/admin`):**
  - Edit almost every aspect of the website from the browser: Hero & identity, 4 metric cards, interactive stack layers, profile narrative & principles, core capabilities, accent color palette, and per-section visibility toggles.
  - Full CRUD for **Experience**, **Projects**, **Skills**, **Certifications & Honours**, and **Education**.
  - Real-time visitor analytics, 30-day traffic charts, referrers, countries, devices, browsers, and **Leads Inbox** with status & private notes.
  - Built-in **Admin Password Rotation**, **One-click Default Seeding**, and **Full JSON Backup / Restore**.
- **Security & Secret Hygiene:** No hardcoded secrets or credentials, fail-fast `JWT_SECRET` enforcement in production, shared `PrismaClient` connection pooling, Zod validation on every mutating route, brute-force rate limiting on `/auth/login`, HTML-escaped email alerts, and explicit CORS allowlist.

## Local Development

```bash
npm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
# Fill DATABASE_URL, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD in apps/api/.env

npm run build --workspace=apps/api
npm run dev
```

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for **Cloudflare Pages** (frontend) and **Railway / Vercel** (backend + Postgres) instructions, and [CLOUDFLARE_SETUP.md](./CLOUDFLARE_SETUP.md) for DNS & SSL configuration.
