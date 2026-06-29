# Analytics

> **Phase:** Phase 6 (basic) · Future (advanced)

---

## Analytics Layers

| Layer | Tool | What It Tracks |
|-------|------|---------------|
| Web analytics | Vercel Analytics | Page views, visitors, CWV |
| Product analytics | Posthog | User behavior, funnels, feature adoption |
| Business metrics | Admin dashboard (built-in) | Revenue, orders, customers |
| Error tracking | Sentry | JS errors, failed actions |
| Performance | Vercel Speed Insights | Core Web Vitals by page |

---

## Vercel Analytics (Phase 6 — Quick Win)

Enable in Vercel Dashboard → Analytics. Free tier included.

```tsx
// app/layout.tsx
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
```

Tracks: page views, referrers, countries, devices. No PII.

---

## Built-in Admin Analytics

Data already in the database — no third-party tool needed for business metrics.

### Dashboard Widgets

```ts
// Revenue this month
const revenue = await prisma.payment.aggregate({
  _sum: { amount: true },
  where: {
    status: 'paid',
    paidAt: { gte: startOfMonth },
  },
});

// Orders by status
const ordersByStatus = await prisma.order.groupBy({
  by: ['status'],
  _count: { id: true },
});

// Top services by revenue
const topServices = await prisma.orderItem.groupBy({
  by: ['serviceId'],
  _sum: { price: true },
  orderBy: { _sum: { price: 'desc' } },
  take: 5,
});

// New customers this month
const newCustomers = await prisma.user.count({
  where: {
    role: 'CUSTOMER',
    createdAt: { gte: startOfMonth },
  },
});
```

### Charts (Recharts)

```tsx
// Monthly revenue trend (12 months)
<LineChart data={monthlyRevenue}>
  <XAxis dataKey="month" />
  <YAxis />
  <Line type="monotone" dataKey="revenue" stroke="#2563EB" />
</LineChart>

// Orders by status (pie)
<PieChart>
  <Pie data={ordersByStatus} dataKey="count" nameKey="status" />
</PieChart>

// Top services (bar)
<BarChart data={topServices}>
  <Bar dataKey="revenue" fill="#06B6D4" />
</BarChart>
```

---

## Posthog (Future — Product Analytics)

**When to add:** Once you have 100+ active users and want to understand behavior.

```bash
pnpm add posthog-js
```

```tsx
// app/providers.tsx
'use client';
import posthog from 'posthog-js';
import { PostHogProvider } from 'posthog-js/react';

posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
  api_host: 'https://app.posthog.com',
  capture_pageview: false, // We'll do this manually
});
```

### Event Tracking Plan

| Event | Properties | Trigger |
|-------|-----------|---------|
| `user_registered` | `{ method }` | Successful registration |
| `user_logged_in` | `{ method }` | Login |
| `service_viewed` | `{ service_id, service_name, category }` | Service detail page |
| `order_placed` | `{ service_id, amount, coupon_used }` | Order submitted |
| `order_completed` | `{ service_id, amount, delivery_days }` | Admin marks complete |
| `review_submitted` | `{ service_id, rating }` | Review posted |
| `ticket_opened` | `{ }` | Support ticket created |
| `wishlist_added` | `{ service_id }` | Service wishlisted |
| `upgrade_prompt_seen` | `{ source }` | If premium tiers added |

---

## Privacy & Compliance

- Vercel Analytics: GDPR compliant, no cookies
- Posthog: EU hosting available; configure to not track PII
- No PII in event properties (use user IDs, not emails)
- Cookie consent banner required if using tracking cookies
- Privacy Policy must list all analytics tools used
- Data retention: configure in each tool (recommend 12 months)

---

## Reports to Build (Admin Dashboard)

| Report | Data Source | Chart Type |
|--------|------------|-----------|
| Revenue over time | payments | Line chart |
| Orders by status | orders | Pie chart |
| Top services | order_items | Bar chart |
| New customers | users | Line chart |
| Average order value | orders | KPI card |
| Repeat customer rate | orders | KPI card |
| Support ticket volume | support_tickets | Bar chart |
| Coupon usage | coupons | Table |

All exportable to CSV for the admin.
