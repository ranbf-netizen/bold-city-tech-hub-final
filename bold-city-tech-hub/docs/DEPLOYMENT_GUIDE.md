# Deployment Guide

Platform: **Vercel** | Database: **Supabase** | Registry: **pnpm**

---

## Prerequisites

- [ ] Node.js 20+ installed locally
- [ ] pnpm installed globally (`npm i -g pnpm`)
- [ ] Supabase project created
- [ ] Vercel account linked to GitHub repo
- [ ] Git repo initialized and pushed

---

## Environment Variables

### Local Development (`.env.local`)

```bash
# ─── Database ───────────────────────────────
DATABASE_URL="postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:5432/postgres"

# ─── Supabase ───────────────────────────────
NEXT_PUBLIC_SUPABASE_URL="https://[ref].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJ..."
SUPABASE_SERVICE_ROLE_KEY="eyJ..."

# ─── App ────────────────────────────────────
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="Bold City Tech Hub"

# ─── Email (Phase 6+) ───────────────────────
RESEND_API_KEY=""

# ─── Monitoring (Phase 6+) ──────────────────
SENTRY_DSN=""
NEXT_PUBLIC_SENTRY_DSN=""
```

### Production (Vercel Dashboard)

Add all the same variables with production values:
- `DATABASE_URL` → Supabase pooled connection string
- `DIRECT_URL` → Supabase direct connection string
- `NEXT_PUBLIC_APP_URL` → `https://boldcitytechhub.com`

---

## Supabase Setup

### 1. Create Project

1. Go to [supabase.com](https://supabase.com) → New project
2. Name: `bold-city-tech-hub`
3. Region: closest to your users
4. Generate a strong DB password → save it

### 2. Get Connection Strings

Settings → Database → Connection pooling:
- **Pooled (pgbouncer):** Use for `DATABASE_URL`
- **Direct:** Use for `DIRECT_URL`

### 3. Configure Auth

Authentication → Settings:
- Site URL: `https://boldcitytechhub.com`
- Redirect URLs: `https://boldcitytechhub.com/**`
- Enable Email provider
- Email confirmation: **Required**

### 4. Storage Buckets

Storage → Create buckets:
```
avatars         (public: true)
order-files     (public: false)
delivery-files  (public: false)
service-images  (public: true)
portfolio       (public: true)
blog            (public: true)
```

---

## Database Setup

```bash
# Install dependencies
pnpm install

# Push schema to Supabase
pnpm prisma db push

# Or generate and run migrations
pnpm prisma migrate dev --name init

# Generate Prisma client
pnpm prisma generate

# Seed the database
pnpm prisma db seed
```

---

## Vercel Deployment

### 1. Connect Repository

1. Vercel Dashboard → Add New Project
2. Import GitHub repository
3. Framework: **Next.js** (auto-detected)
4. Build command: `pnpm build`
5. Install command: `pnpm install`
6. Output directory: `.next`

### 2. Add Environment Variables

Vercel Dashboard → Settings → Environment Variables
→ Add all variables from `.env.local` with production values

### 3. Deploy

```bash
# Trigger deploy via git push
git push origin main

# Or deploy manually
pnpm dlx vercel --prod
```

---

## Build & Test Locally (Before Deploying)

```bash
# Clean install
pnpm install

# Type check
pnpm tsc --noEmit

# Lint
pnpm lint

# Build
pnpm build

# Start production server locally
pnpm start
```

---

## Deployment Checklist

### Before First Deploy
- [ ] All environment variables set in Vercel
- [ ] Supabase project configured (auth URLs, storage buckets)
- [ ] Database migrated and seeded
- [ ] Domain connected in Vercel
- [ ] SSL auto-provisioned (Vercel handles this)
- [ ] Build passes locally

### Before Each Production Deploy
- [ ] `pnpm tsc --noEmit` passes
- [ ] `pnpm lint` passes
- [ ] `pnpm build` succeeds locally
- [ ] Critical user flows tested
- [ ] Database migration tested on staging first

---

## Custom Domain Setup

1. Vercel → Project → Settings → Domains
2. Add `boldcitytechhub.com` + `www.boldcitytechhub.com`
3. Update DNS at your registrar:
   - A record: `@` → `76.76.21.21`
   - CNAME: `www` → `cname.vercel-dns.com`
4. Vercel auto-provisions SSL

---

## Monitoring

### Error Tracking (Sentry)

```bash
pnpm add @sentry/nextjs
pnpm dlx @sentry/wizard@latest -i nextjs
```

### Vercel Analytics

Enable in Vercel Dashboard → Analytics (free tier available).

### Uptime Monitoring

Use [BetterUptime](https://betteruptime.com) or [UptimeRobot](https://uptimerobot.com):
- Monitor: `https://boldcitytechhub.com`
- Monitor: `https://boldcitytechhub.com/api/health`
- Alert via email on downtime

---

## Rollback

If a production deploy breaks something:

1. Vercel Dashboard → Deployments
2. Find last working deployment
3. Click "..." → **Promote to Production**
4. Instant rollback — no rebuild needed

---

## CI/CD (GitHub Actions — Optional)

```yaml
# .github/workflows/ci.yml
name: CI

on:
  pull_request:
    branches: [main]

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'
      - run: pnpm install
      - run: pnpm tsc --noEmit
      - run: pnpm lint
      - run: pnpm build
```
