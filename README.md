# kothakoli-Assistant

**kothakoli-Assistant** is a full-stack e-commerce, landing page, and Meta automation control center built for **Kothakoli** (`https://kothakoli.com.bd/`) — an in-house manufacturer of **Wall Frames, Wall Clocks, Banners, and Festoons**.

---

## Architecture

1. **Cloudflare Workers / Pages Dashboard (`src/*`)**
   - Next.js App Router + TypeScript + Tailwind CSS + `@opennextjs/cloudflare`
   - Executive **AutoMode** UI with Dark/Light theme, Bangla/English (`BN / EN`) toggle, and per-module `AUTO` / `MANUAL` autonomy controls.
   - 100% Cloudflare Workers-compatible (uses Web Crypto API AES-GCM for Vault encryption and standard `fetch` for Gemini & Meta Graph APIs).
2. **Supabase PostgreSQL (`supabase/schema.sql`)**
   - 6 tables: `system_settings`, `synced_products`, `landing_pages`, `social_posts`, `automation_tasks`, `activity_logs`.
3. **Antigravity Local Browser Bridge (`worker/browser-agent.ts`)**
   - Standalone `playwright-core` worker connecting over Chrome DevTools Protocol (`http://localhost:9222`) to your already-authenticated Antigravity Chrome/Chromium session.

---

## Setup & Running Locally

### 1. Apply Supabase Schema
Open the **Supabase SQL Editor** for project `dgszvegpqsugrjahxfij` and run `supabase/schema.sql` (idempotent).

### 2. Start the Dashboard
```bash
npm install
npm run dev
```

### 3. Start Antigravity Browser with CDP + Run Worker
Launch Chrome/Chromium with remote debugging enabled on port `9222` (signed into `kothakoli.com.bd/admin` and `business.facebook.com`):
```bash
# Windows (Chrome / Chromium)
chrome.exe --remote-debugging-port=9222
```
Then start the local worker:
```bash
npm run worker
```

---

## Cloudflare Deployment (`@opennextjs/cloudflare`)

```bash
npm run build:cf
npm run deploy:cf
```

Required Cloudflare Workers/Pages environment variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GEMINI_API_KEY`
- `ENCRYPTION_SECRET`
