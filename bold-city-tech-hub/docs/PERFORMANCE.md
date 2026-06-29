# Performance

Performance targets, strategies, and implementation for Bold City Tech Hub.

---

## Core Web Vitals Targets

| Metric | Target | Meaning |
|--------|--------|---------|
| LCP (Largest Contentful Paint) | < 2.5s | Main content loads fast |
| INP (Interaction to Next Paint) | < 200ms | UI feels instant |
| CLS (Cumulative Layout Shift) | < 0.1 | No layout jumping |
| FCP (First Contentful Paint) | < 1.8s | Something appears quickly |
| TTFB (Time to First Byte) | < 800ms | Server responds fast |

---

## Rendering Strategy

| Route | Strategy | Reason |
|-------|----------|--------|
| `/` (Home) | SSG | Never changes, CDN cacheable |
| `/services` | SSG + ISR (1hr) | Occasional updates |
| `/services/[slug]` | SSG + ISR (1hr) | Service details stable |
| `/portfolio` | SSG + ISR (24hr) | Rarely changes |
| `/pricing` | SSG | Rarely changes |
| `/about` | SSG | Static |
| `/blog` | SSG + ISR (30min) | New posts |
| `/blog/[slug]` | SSG + ISR (1hr) | Articles |
| `/dashboard/*` | SSR | Auth, personalized |
| `/admin/*` | SSR | Real-time data needed |
| `/auth/*` | SSR | Session-dependent |

---

## Image Optimization

```tsx
// Always use next/image
import Image from 'next/image';

// Hero image (LCP candidate — add priority)
<Image
  src="/hero-bg.webp"
  alt="Bold City Tech Hub"
  width={1920}
  height={1080}
  priority          // preloads immediately
  quality={85}
/>

// Below-fold images (lazy load)
<Image
  src={service.thumbnailUrl}
  alt={service.name}
  width={400}
  height={300}
  loading="lazy"    // default, explicit for clarity
/>
```

**Rules:**
- Every `<Image>` has explicit `width` and `height` → prevents CLS
- Hero + above-fold: `priority={true}` → prevents LCP delay
- Format: WebP/AVIF auto-served by Next.js
- Store in Supabase Storage → CDN-served

---

## Font Optimization

```ts
// next/font eliminates layout shift and external DNS lookup
import { Inter } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
  preload: true,
});
```

- No FOUT (flash of unstyled text)
- No external font request on client
- Only load weights that are actually used

---

## Bundle Optimization

### Dynamic Imports

Heavy components loaded only when needed:

```ts
// Charts — heavy Recharts bundle, only in admin
const RevenueChart = dynamic(() => import('@/components/admin/RevenueChart'), {
  loading: () => <Skeleton className="h-64 w-full" />,
  ssr: false,
});

// Rich text editor — only in blog form
const BlogEditor = dynamic(() => import('@/components/admin/BlogEditor'), {
  loading: () => <Skeleton className="h-96 w-full" />,
  ssr: false,
});
```

### Tree Shaking

```ts
// ✅ Import only what you need
import { format } from 'date-fns';
import { BarChart, XAxis, YAxis } from 'recharts';

// ❌ Never do this
import * as dateFns from 'date-fns';
```

### Bundle Analysis

```bash
# Analyze bundle
ANALYZE=true pnpm build
```

Add `@next/bundle-analyzer` to visualize what's in the bundle.

---

## Caching Strategy

### Static Assets

```ts
// next.config.ts
headers: async () => [
  {
    source: '/:all*(svg|jpg|png|webp|avif|woff2)',
    headers: [
      { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
    ],
  },
],
```

### API Response Caching

```ts
// Server Component data fetching with revalidation
const services = await prisma.service.findMany({ where: { isActive: true } });
// Wrapped with: unstable_cache or revalidatePath

// ISR for static pages
export const revalidate = 3600; // revalidate every hour
```

### React Query (Client-side)

```ts
const { data } = useQuery({
  queryKey: ['notifications', userId],
  queryFn: fetchNotifications,
  staleTime: 30 * 1000,    // consider fresh for 30s
  gcTime: 5 * 60 * 1000,  // keep in cache for 5min
});
```

---

## Server Components Strategy

**Default: Server Component.** Convert to Client Component only when you need:
- `useState` / `useEffect`
- Browser APIs
- Event listeners
- Framer Motion animations

```tsx
// ✅ Server Component — data fetching, no interactivity
async function OrdersPage() {
  const orders = await prisma.order.findMany(...);
  return <OrdersList orders={orders} />;
}

// ✅ Client Component — only the interactive part
'use client';
function OrdersList({ orders }) {
  const [filter, setFilter] = useState('all');
  // ...
}
```

---

## Lazy Loading & Virtualization

```tsx
// Long lists (100+ items) — use virtual scroll
import { useVirtualizer } from '@tanstack/react-virtual';

// Infinite scroll for service marketplace
// Pagination for admin tables (easier to manage + better perf)
```

---

## Performance Monitoring

### Tools

| Tool | Use |
|------|-----|
| Lighthouse (DevTools) | Local audit |
| PageSpeed Insights | Real-world CWV data |
| Vercel Analytics | Production CWV monitoring |
| Sentry Performance | Slow transactions, N+1 queries |

### Slow Query Detection

```ts
// Log slow Prisma queries in development
const prisma = new PrismaClient({
  log: [
    { emit: 'event', level: 'query' },
  ],
});

prisma.$on('query', (e) => {
  if (e.duration > 100) {
    console.warn(`Slow query (${e.duration}ms):`, e.query);
  }
});
```

---

## Performance Checklist (Pre-Launch)

- [ ] Lighthouse score ≥ 90 on all public pages
- [ ] LCP < 2.5s (mobile + desktop)
- [ ] CLS < 0.1 (images have width/height)
- [ ] No render-blocking resources
- [ ] next/image on all images
- [ ] next/font for all fonts
- [ ] Dynamic imports for heavy components
- [ ] Bundle analyzed — no unnecessary large deps
- [ ] ISR configured on all public pages
- [ ] Vercel Analytics enabled
