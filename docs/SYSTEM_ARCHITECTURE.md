# System Architecture

---

## Architecture Overview

Bold City Tech Hub uses a **monolithic Next.js 15 App Router** architecture deployed on Vercel, with Supabase as the backend-as-a-service layer (PostgreSQL + Auth + Storage).

```
┌─────────────────────────────────────────────────────────┐
│                        CLIENT                           │
│         Browser / Mobile Browser / PWA                  │
└───────────────────────────┬─────────────────────────────┘
                            │ HTTPS
┌───────────────────────────▼─────────────────────────────┐
│                    VERCEL EDGE                          │
│         Next.js 15 App Router (SSR + SSG + RSC)         │
│                                                         │
│  ┌─────────────────┐   ┌──────────────────────────┐    │
│  │  Server Actions  │   │     API Routes           │    │
│  │  (mutations)     │   │  /api/* (webhooks, etc.) │    │
│  └────────┬─────────┘   └─────────────┬────────────┘    │
│           │                           │                  │
│  ┌────────▼───────────────────────────▼────────────┐    │
│  │              Prisma ORM                          │    │
│  └────────────────────────┬─────────────────────────┘    │
└───────────────────────────┼─────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────┐
│                      SUPABASE                           │
│  ┌───────────────┐  ┌──────────────┐  ┌─────────────┐  │
│  │  PostgreSQL   │  │     Auth     │  │   Storage   │  │
│  │  (via Prisma) │  │  (sessions)  │  │   (files)   │  │
│  └───────────────┘  └──────────────┘  └─────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## Tech Stack Decisions

### Frontend

| Technology | Version | Why |
|-----------|---------|-----|
| Next.js | 15 | App Router, RSC, Server Actions, built-in optimization |
| React | 19 | Latest concurrent features, actions API |
| TypeScript | 5+ | Type safety, better DX, fewer runtime errors |
| Tailwind CSS | 3 | Utility-first, fast styling, responsive built-in |
| shadcn/ui | Latest | Accessible, unstyled-by-default components |
| Framer Motion | Latest | Production-grade animations |

### Backend

| Technology | Why |
|-----------|-----|
| Next.js Server Actions | Co-located mutations, no separate API needed for CRUD |
| Next.js API Routes | Webhooks, third-party callbacks, public endpoints |
| Prisma | Type-safe ORM, schema-first, migrations |
| Zod | Runtime validation on server + client |

### Infrastructure

| Service | Role |
|---------|------|
| Supabase PostgreSQL | Primary database |
| Supabase Auth | User sessions, OAuth, magic links |
| Supabase Storage | File uploads (profile photos, order files) |
| Vercel | Hosting, edge functions, CI/CD |

---

## Rendering Strategy

| Page | Strategy | Reason |
|------|----------|--------|
| Home, Services, Portfolio, About | SSG | Fast, SEO-optimized, rarely changes |
| Blog | SSG + ISR (revalidate: 3600) | Fresh content without rebuild |
| Service Detail | SSG + ISR | Mostly static, price may change |
| Pricing | SSG | Rarely changes |
| Dashboard | SSR | Auth-protected, personalized |
| Admin Panel | SSR | Auth-protected, real-time data |
| Order Tracking | SSR | Always fresh |
| Search Results | SSR / Client | Dynamic query-based |

---

## Data Flow

### Read (Server Component)
```
Page Component (RSC)
  → Prisma query (direct DB access on server)
  → Returns data as props to Client Components
```

### Write (Server Action)
```
Client Component → calls Server Action
  → Zod validation
  → Auth check
  → Prisma mutation
  → Revalidate path / redirect
  → Returns result to client
```

### File Upload
```
Client → Supabase Storage SDK (client-side direct upload)
  → Returns public URL
  → URL saved via Server Action to DB
```

---

## Authentication Flow (Summary)

See `AUTHENTICATION_FLOW.md` for full detail.

- Supabase Auth handles sessions via httpOnly cookies
- Middleware (`middleware.ts`) protects `/dashboard` and `/admin` routes
- Role stored in `profiles` table — checked on every protected Server Action

---

## Folder Architecture

See `FOLDER_STRUCTURE.md` for full detail.

- Feature-based: `app/(marketing)/`, `app/(dashboard)/`, `app/(admin)/`
- Route groups for layout separation without URL segments
- `components/ui/` — shadcn primitives
- `components/shared/` — reused across marketing + dashboard
- `lib/` — Prisma client, Supabase client, utilities

---

## Scalability Considerations

| Concern | Current Solution | Future Solution |
|---------|----------------|----------------|
| DB connections | Supabase pooler | PgBouncer / Prisma Accelerate |
| File storage | Supabase Storage | Cloudflare R2 (cost) |
| Search | Postgres full-text | Algolia / Typesense |
| Email | Resend | Resend (scales) |
| Payments | Architecture only | Stripe |
| SMS | Not yet | Twilio |
| Cache | Next.js fetch cache | Redis / Upstash |

---

## Environment Variables

```bash
# Database
DATABASE_URL=
DIRECT_URL=

# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# App
NEXT_PUBLIC_APP_URL=
NEXTAUTH_SECRET=

# Email (future)
RESEND_API_KEY=
```
