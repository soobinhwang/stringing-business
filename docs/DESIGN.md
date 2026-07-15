# Min's Racquet Stringing — Tracker Design

**Date:** 2026-07-14 · **Status:** Approved

## Goal
Mobile-first web app for Min's tennis racquet stringing business (~100 clients, Coquitlam BC). Min logs jobs on his phone in ~15 seconds; each client gets a permanent private link to their own history.

## Tech stack
- Next.js (App Router, TypeScript, Tailwind) — deployed on Cloudflare
- Supabase (Postgres) free tier — data store
- `html-to-image` — PNG snapshot of client history
- Cost target: $0/month (optional custom domain ~$12/yr)

## Data model
- **clients** — id, name, phone?, notes?, share_token (long random, unique), created_at
- **racquets** — id, client_id, label (e.g., "Yonex EZONE 98"), notes?
- **reels** — id, string_name, gauge, cost, purchase_date, est_jobs (default 17), retired (bool). Jobs used = count of jobs referencing the reel; remaining = est_jobs − used; cost/job = cost ÷ est_jobs. Low-reel warning at ≤3 remaining.
- **jobs** — id, client_id, racquet_id, reel_id, date, tension_main, tension_cross?, price, paid (bool), payment_method?, notes?
- **string_catalog** — seeded from poster (19 strings: name, gauge, price) for quick reel creation and price prefill

## Admin (password-protected)
Single password (env var), entered once per device → signed long-lived cookie (HMAC). Middleware guards all admin routes.

1. **Home** — search-as-you-type client list, big "+ New Job", badges: unpaid jobs, low reels
2. **New Job** — client picker → racquet → reel dropdown (active reels) → tension dropdown → price (prefilled: string price + $15 labor, or client's last price) → paid toggle
3. **Client detail** — racquets, job history, unpaid total, Share: copy link / download image
4. **Inventory** — reels with jobs-remaining progress bars, add reel (from catalog or custom), cost-per-job

## Client-facing page
`/c/<share_token>` — no login; shows only that client's name + history (date, racquet, string, tension — prices and payment status are hidden from clients). Live-updating. `noindex`. PNG download of the same view. No navigation to anything else.

## Theme — match the poster
Orange primary + peach accents + white cards, ink text, Inter font, rounded cards, large touch targets. "Racquet" spelling. Prices CAD. Client page styled like a digital extension of the printed price poster.

## Out of scope (v1)
Notifications, online payments, booking, Korean language, multi-stringer.
