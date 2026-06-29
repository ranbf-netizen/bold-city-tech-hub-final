# Component Library

All UI components, their props, variants, and usage guidelines.

---

## Foundation: shadcn/ui

This project uses **shadcn/ui** as the base component library. Components are copied into `components/ui/` and customized per `UI_GUIDELINES.md`.

Install components as needed:
```bash
pnpm dlx shadcn@latest add button input card dialog ...
```

---

## Custom Components

### `<ServiceCard />`

Displays a service in the marketplace grid.

```tsx
interface ServiceCardProps {
  service: {
    id: string;
    name: string;
    slug: string;
    shortDescription: string;
    price: number;
    discountPrice?: number;
    thumbnailUrl?: string;
    deliveryDays: number;
    category: { name: string };
    _count?: { reviews: number };
  };
  isWishlisted?: boolean;
}
```

**Variants:**
- Default grid card (thumbnail, name, price, category, wishlist toggle)
- Featured card (larger, gradient border)
- Compact list card (horizontal layout)

---

### `<OrderStatusBadge />`

```tsx
interface OrderStatusBadgeProps {
  status: OrderStatus;
  size?: 'sm' | 'md';
}
```

| Status | Color |
|--------|-------|
| PENDING | Yellow |
| CONFIRMED | Blue |
| PROCESSING | Purple |
| WAITING_FOR_CLIENT | Orange |
| COMPLETED | Green |
| CANCELLED | Red |
| REFUNDED | Gray |

---

### `<OrderTimeline />`

Visual stepper showing order progress.

```tsx
interface OrderTimelineProps {
  currentStatus: OrderStatus;
  history: { status: OrderStatus; timestamp: Date; note?: string }[];
}
```

---

### `<FileUploader />`

Drag-and-drop file upload to Supabase Storage.

```tsx
interface FileUploaderProps {
  bucket: string;        // Supabase storage bucket
  path: string;          // folder path in bucket
  accept?: string;       // MIME types
  maxSize?: number;      // bytes
  multiple?: boolean;
  onUpload: (urls: string[]) => void;
  onError?: (error: string) => void;
}
```

---

### `<StatCard />`

Dashboard metric widget.

```tsx
interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;       // percentage
    direction: 'up' | 'down';
  };
  color?: 'blue' | 'green' | 'purple' | 'orange';
}
```

---

### `<DashboardSidebar />`

Customer portal sidebar with navigation links and user info.

Props: `user: { name, email, avatarUrl, role }`

Navigation items:
- Overview
- My Orders
- Wishlist
- Support
- Notifications
- Profile
- Logout

---

### `<AdminSidebar />`

Admin panel sidebar with full admin navigation.

Collapsible on desktop. Full-screen drawer on mobile.
Shows active route with highlight.

---

### `<RevenueChart />`

Recharts line chart for monthly revenue.

```tsx
interface RevenueChartProps {
  data: { month: string; revenue: number; orders: number }[];
  period?: '3m' | '6m' | '12m';
}
```

---

### `<NotificationItem />`

Individual notification in the notification panel.

```tsx
interface NotificationItemProps {
  notification: {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    isRead: boolean;
    link?: string;
    createdAt: Date;
  };
  onRead: (id: string) => void;
}
```

---

### `<TicketThread />`

Message thread for support tickets.

```tsx
interface TicketThreadProps {
  ticket: SupportTicket & { messages: TicketMessage[] };
  currentUserId: string;
  onReply: (message: string, fileUrl?: string) => void;
}
```

---

### `<HeroSection />`

Homepage hero. Full-width with gradient background, glassmorphism card.

Props: none (content from CMS/settings in future; hardcoded in Phase 1)

Features:
- Animated headline (word by word)
- Framer Motion entrance for all elements
- CTA buttons with glow on hover
- Floating stats cards with glass effect
- Subtle grid/dot background pattern

---

### `<PricingCard />`

```tsx
interface PricingCardProps {
  name: string;
  price: number;
  description: string;
  features: string[];
  isPopular?: boolean;
  ctaLabel: string;
  ctaHref: string;
}
```

Popular card: accent border + "Most Popular" badge + slightly larger.

---

### `<TestimonialsSection />`

Auto-scrolling testimonial carousel with pause-on-hover.

---

### `<BlogCard />`

```tsx
interface BlogCardProps {
  post: {
    title: string;
    slug: string;
    excerpt?: string;
    coverImageUrl?: string;
    publishedAt: Date;
    author: { firstName: string; avatarUrl?: string };
    tags: string[];
  };
}
```

---

## Shared UI Patterns

### Empty State

```tsx
<EmptyState
  icon={PackageIcon}
  title="No orders yet"
  description="Browse our services and place your first order."
  action={{ label: "Browse Services", href: "/services" }}
/>
```

### Loading Skeleton

Every data-loading page has a matching skeleton:
- `OrderCardSkeleton`
- `ServiceCardSkeleton`
- `TableRowSkeleton`
- `StatCardSkeleton`

### Error Boundary

Every route wrapped with `<ErrorBoundary>` showing:
- Friendly error message
- "Try again" button
- Link back to home/dashboard

---

## Accessibility Requirements (All Components)

- Keyboard navigable
- Focus rings visible
- ARIA labels on icon-only buttons
- `aria-live` on toast/notification areas
- Color never sole indicator of meaning
- Min touch target 44×44px
