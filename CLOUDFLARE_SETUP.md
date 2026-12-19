# Cloudflare Pages, DNS & SSL Setup

## 1. Domains on Cloudflare
Add your domains to Cloudflare:
- `sagarkandel.com` (Primary)
- `sagar-kandel.com.np` (301 redirect to `https://sagarkandel.com`)

## 2. Frontend — Cloudflare Pages (`sagarkandel.com`)
Connect `SagarKandel/website` (`main` branch) in **Cloudflare Dashboard → Workers & Pages → Pages**:
- **Root directory:** `apps/web`
- **Build command:** `npm install && npm run build`
- **Build output directory:** `out`
- **Environment variable:** `NEXT_PUBLIC_API_URL=https://api.sagarkandel.com` (or your Railway/Vercel URL)
- Attach custom domains `sagarkandel.com` and `www.sagarkandel.com` directly in Cloudflare Pages (Cloudflare automatically manages the CNAME records and SSL).

## 3. Backend API DNS (Railway or Vercel)
| Type | Name | Value | Proxy |
| :--- | :--- | :--- | :--- |
| CNAME | `api` | `<your-service>.up.railway.app` (or Vercel target) | DNS only (grey cloud) while issuing SSL, then Proxied if desired |

## 4. Redirect `sagar-kandel.com.np` → `sagarkandel.com`
Create a Cloudflare **Redirect Rule**:
- When hostname equals `sagar-kandel.com.np` (or `www.sagar-kandel.com.np`)
- Static 301 redirect to `https://sagarkandel.com`

## 5. SSL/TLS & Security
- SSL/TLS Mode: **Full (strict)**
- Always Use HTTPS: **ON**
- Security headers are automatically applied from `apps/web/public/_headers`.
