# Sagar Kandel — Network & Systems Engineer Portfolio

Personal portfolio, interactive engineering case studies (`/projects/<slug>`), in-site PDF résumé viewer (`/resume`), and Cloudflare Access–protected CMS admin console (`/admin`) running 100% on Cloudflare.

## Architecture

```
website/
├── apps/
│   └── web/
│       ├── src/          → Next.js 14 static export (output: "out") on Cloudflare Pages
│       ├── functions/    → Cloudflare Pages Functions (/api/content, /api/contact, /api/admin/*, /media/*)
│       ├── migrations/   → Cloudflare D1 SQL migrations (0001_init.sql)
│       └── wrangler.toml → Local dev & D1/R2 migration bindings
├── scripts/
│   └── migrate-from-vercel.ts → One-off local data import script into D1 + R2 via wrangler
└── .github/
    └── workflows/ci.yml  → Typecheck Pages Functions, lint, and build Next.js export
```

## Highlights

- **Dark Infrastructure Design System:** Near-black `#0B0D10` / `#14181E` palette, self-hosted `Inter` + `JetBrains Mono`, searchable 6-category technical skills, 6 dedicated `/projects/<slug>` case studies with sanitised architecture diagrams, WCAG 2.2 AA contrast & keyboard support.
- **100% Cloudflare Backend (Free Tier):**
  - **D1 (`sagarkandel-db`):** Normalised tables for CMS settings, experience, skills, projects, credentials, education, contact leads, media metadata, and durable per-IP rate limits.
  - **R2 (`sagarkandel-media`):** Private bucket served via `/media/<key>` with immutable caching and `<= 200 KB` WebP/AVIF enforcement for raster photos/logos.
  - **Turnstile:** Managed widget on the contact form with server-side `siteverify` enforcement in `POST /api/contact`.
  - **Cloudflare Access:** Protects `/admin*` and `/api/admin*` with cryptographic RS256 `Cf-Access-Jwt-Assertion` JWT verification against Cloudflare Access JWKS.
  - **Cloudflare Web Analytics:** Privacy-first traffic & Core Web Vitals telemetry.

## Local Development

```bash
npm install
cp apps/web/.env.example apps/web/.env.local
npm run typecheck:functions
npm run lint
npm run build
```

To run locally with Cloudflare Pages Functions, D1, and R2 via Wrangler:

```bash
cd apps/web
npx wrangler d1 migrations apply sagarkandel-db --local
npx wrangler pages dev out
```

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) and [CLOUDFLARE_SETUP.md](./CLOUDFLARE_SETUP.md) for Cloudflare Pages, D1, R2, Turnstile, and Access details.
