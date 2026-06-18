# DukaanBook — Mobile Communication Shop Manager

A production-ready, **offline-first Progressive Web App (PWA)** for a Pakistani
mobile communication shop owner. Tracks four lines of business in one app:

1. **JazzCash & EasyPaisa** mobile wallet agent transactions (withdrawals, sends, deposits, bills)
2. **Echo sound system** daily rental (weddings, funerals, events)
3. **Telecom load distribution** — receive bulk load from Jazz/Telenor/Zong/Ufone and distribute to retailer shops
4. **SIM card sales** to retail shops

All data is stored locally on the device (`localStorage`) — **no backend, works 100% offline.**

---

## Tech stack

- React 18 + Vite + TypeScript
- Tailwind CSS v3 (dark theme)
- Zustand + `persist` middleware (localStorage key `dukaanbook-v1`)
- React Router v6
- Recharts (reports), Lucide icons, date-fns, PapaParse (CSV)
- `vite-plugin-pwa` + Workbox (installable, offline service worker)
- **Supabase** (Postgres + Auth + Realtime) for optional cloud sync

---

## Development

```bash
npm install      # install dependencies
npm run dev      # start dev server (http://localhost:5173)
npm run build    # type-check + production build to dist/
npm run preview  # preview the production build locally
```

> Without Supabase keys (below), the app runs **local-only** — all data stays in
> the browser, no login. This is the default if you just `npm run dev`.

Regenerate PWA icons (already committed in `public/icons/`):

```bash
node scripts/gen-icons.mjs
```

---

## Cloud sync setup (Supabase)

Cloud sync lets the owner log in on any device, see the same data, and survive a
lost phone. It's **optional** — leave the keys blank and the app stays local-only.

**One-time setup:**

1. Create a free project at [supabase.com](https://supabase.com).
2. **SQL Editor → New query →** paste the contents of [`supabase/schema.sql`](supabase/schema.sql) → **Run.**
   This creates the `records` table, Row Level Security, and Realtime.
3. **Authentication → Users → Add user** → create the owner's email + password.
   (Single-owner model: one account, used on every device.)
4. **Project Settings → API** → copy the **Project URL** and the **anon / public** key.
5. Create a `.env` file (copy from [`.env.example`](.env.example)):

   ```bash
   VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```

The anon key is **public by design** — it's safe to ship in the browser. Data is
protected by Row Level Security (each account only ever sees its own rows).

**How sync works:** the local store stays the source of truth for the UI (so the
app is instant and works offline). A background engine pushes local changes and
pulls remote ones, resolving conflicts by **last-write-wins** (`updatedAt`
timestamp). Deletes propagate via tombstones. Sync fires on login, ~2s after any
edit, on reconnect/focus, and instantly via Supabase Realtime when another device
changes data. The sync status chip on the Dashboard shows Synced / Syncing /
Offline / error and can be tapped to sync now.

---

## Deployment

After `npm run build`, the `dist/` folder is the complete app.

### Vercel (recommended)

1. Import the repo (or drag the project folder) into Vercel.
2. **Project → Settings → Environment Variables** → add `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY` (same values as your `.env`).
3. Deploy. Build command `npm run build`, output dir `dist`.

Netlify works identically (env vars under **Site settings → Environment**).

> **Deploy to a domain root.** The app uses `BrowserRouter` with `start_url: '/'`.
> For a GitHub Pages *sub-path*, you'd need to set Vite's `base` and the router
> `basename` — root domains (Vercel/Netlify) need no changes.

> If you deploy **without** the env vars, the app still works — it just runs in
> local-only mode (no login, no sync).

### Installing on a device

Once deployed and opened in Chrome:

- **Android**: Chrome menu (⋮) → **Add to Home Screen**
- **Windows**: Chrome shows an **install icon** in the address bar

The app works fully offline after the first load. With sync configured, data is
also backed up to Supabase and shared across the owner's devices.

---

## Project structure

```
src/
├── store/         # types.ts, useAppStore.ts (Zustand + persist + sync helpers)
├── sync/          # supabaseClient, syncEngine (push/pull/LWW), AuthContext
├── pages/         # Dashboard, Wallet, SoundRental, TelecomLoad, Reports
├── components/
│   ├── AuthGate.tsx   # login screen / local-only gate
│   ├── layout/    # BottomNav, PageHeader, SyncStatus
│   ├── modals/    # bottom-sheet forms for each module
│   ├── cards/     # SummaryCard, TransactionItem, PendingAlert
│   └── ui/        # Button, Input, Select, Modal, Tabs, Badge, EmptyState
├── utils/         # format (PKR/dates), calculations, export (CSV), labels
└── hooks/         # useInstallPrompt, useDateFilter

supabase/schema.sql   # run once in the Supabase SQL editor
.env.example          # copy to .env and fill in your keys
```

---

## Business logic notes

- **Sound rental**: `balanceDue = totalCharge − advancePaid` (never negative). *Mark Paid* sets paid + zero balance; *Mark Returned* flips return status.
- **Load distribution**: your **margin = loadAmount − costPrice**. Cost price is optional (margin 0 if omitted). Receivable = unpaid distributions.
- **Retailer credit**: if a retailer has a credit limit, the distribution modal **warns** (does not block) when pending + new load exceeds it.
- **Dashboard "Today"**: filters every module to today's date for daily earnings.

---

*Offline-first · Dark theme · Mobile-first (max-width 700px) · PKR formatting (`₨1,23,456`)*
