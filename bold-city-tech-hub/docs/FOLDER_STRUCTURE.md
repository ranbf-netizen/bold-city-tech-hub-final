# Folder Structure

Complete file and folder layout for Bold City Tech Hub.

---

## Root

```
bold-city-tech-hub/
├── app/                    # Next.js App Router
├── components/             # All UI components
├── lib/                    # Utilities, db, auth, actions
├── hooks/                  # Custom React hooks
├── store/                  # Zustand stores
├── types/                  # TypeScript types
├── prisma/                 # Prisma schema + migrations
├── public/                 # Static assets
├── docs/                   # Project documentation (this folder)
├── styles/                 # Global CSS
├── middleware.ts            # Auth + route protection
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
├── pnpm-lock.yaml
├── .env.local
├── .env.example
└── README.md
```

---

## App Directory (Next.js App Router)

```
app/
├── (marketing)/                    # Public-facing website
│   ├── layout.tsx                  # Marketing layout (Navbar + Footer)
│   ├── page.tsx                    # / Home
│   ├── services/
│   │   ├── page.tsx                # /services
│   │   └── [slug]/
│   │       └── page.tsx            # /services/[slug]
│   ├── portfolio/
│   │   └── page.tsx                # /portfolio
│   ├── pricing/
│   │   └── page.tsx                # /pricing
│   ├── about/
│   │   └── page.tsx                # /about
│   ├── blog/
│   │   ├── page.tsx                # /blog
│   │   └── [slug]/
│   │       └── page.tsx            # /blog/[slug]
│   ├── contact/
│   │   └── page.tsx                # /contact
│   ├── faq/
│   │   └── page.tsx                # /faq
│   ├── privacy/
│   │   └── page.tsx                # /privacy-policy
│   └── terms/
│       └── page.tsx                # /terms
│
├── (auth)/                         # Auth pages
│   ├── layout.tsx                  # Centered auth layout
│   ├── login/
│   │   └── page.tsx                # /login
│   ├── register/
│   │   └── page.tsx                # /register
│   ├── forgot-password/
│   │   └── page.tsx                # /forgot-password
│   ├── reset-password/
│   │   └── page.tsx                # /reset-password
│   └── verify-email/
│       └── page.tsx                # /verify-email
│
├── (dashboard)/                    # Customer portal
│   ├── layout.tsx                  # Dashboard layout (Sidebar + Header)
│   ├── dashboard/
│   │   └── page.tsx                # /dashboard
│   ├── dashboard/orders/
│   │   ├── page.tsx                # /dashboard/orders
│   │   └── [id]/
│   │       └── page.tsx            # /dashboard/orders/[id]
│   ├── dashboard/profile/
│   │   └── page.tsx                # /dashboard/profile
│   ├── dashboard/wishlist/
│   │   └── page.tsx                # /dashboard/wishlist
│   ├── dashboard/support/
│   │   ├── page.tsx                # /dashboard/support
│   │   └── [id]/
│   │       └── page.tsx            # /dashboard/support/[id]
│   ├── dashboard/notifications/
│   │   └── page.tsx                # /dashboard/notifications
│   └── dashboard/invoices/
│       └── page.tsx                # /dashboard/invoices
│
├── (admin)/                        # Admin panel
│   ├── layout.tsx                  # Admin layout
│   ├── admin/
│   │   └── page.tsx                # /admin (dashboard)
│   ├── admin/orders/
│   │   ├── page.tsx
│   │   └── [id]/page.tsx
│   ├── admin/customers/
│   │   ├── page.tsx
│   │   └── [id]/page.tsx
│   ├── admin/services/
│   │   ├── page.tsx
│   │   ├── new/page.tsx
│   │   └── [id]/edit/page.tsx
│   ├── admin/categories/
│   │   └── page.tsx
│   ├── admin/portfolio/
│   │   └── page.tsx
│   ├── admin/blog/
│   │   ├── page.tsx
│   │   ├── new/page.tsx
│   │   └── [id]/edit/page.tsx
│   ├── admin/coupons/
│   │   └── page.tsx
│   ├── admin/testimonials/
│   │   └── page.tsx
│   ├── admin/faqs/
│   │   └── page.tsx
│   ├── admin/support/
│   │   ├── page.tsx
│   │   └── [id]/page.tsx
│   ├── admin/announcements/
│   │   └── page.tsx
│   ├── admin/reports/
│   │   └── page.tsx
│   ├── admin/media/
│   │   └── page.tsx
│   ├── admin/roles/
│   │   └── page.tsx
│   ├── admin/logs/
│   │   └── page.tsx
│   └── admin/settings/
│       └── page.tsx
│
├── api/
│   ├── auth/
│   │   └── callback/
│   │       └── route.ts
│   ├── health/
│   │   └── route.ts
│   └── webhooks/
│       └── stripe/
│           └── route.ts
│
├── layout.tsx                      # Root layout (fonts, providers)
├── globals.css
├── not-found.tsx
├── error.tsx
├── loading.tsx
└── sitemap.ts
```

---

## Components Directory

```
components/
├── ui/                             # shadcn/ui primitives
│   ├── button.tsx
│   ├── input.tsx
│   ├── card.tsx
│   ├── dialog.tsx
│   ├── dropdown-menu.tsx
│   ├── badge.tsx
│   ├── avatar.tsx
│   ├── toast.tsx
│   ├── table.tsx
│   ├── tabs.tsx
│   ├── skeleton.tsx
│   └── ... (all shadcn components)
│
├── shared/                         # Reused across marketing + dashboard
│   ├── Navbar.tsx
│   ├── Footer.tsx
│   ├── Logo.tsx
│   ├── ThemeToggle.tsx
│   ├── NotificationBell.tsx
│   └── UserAvatar.tsx
│
├── marketing/                      # Marketing page components
│   ├── HeroSection.tsx
│   ├── ServicesGrid.tsx
│   ├── ServiceCard.tsx
│   ├── FeaturedServices.tsx
│   ├── TestimonialsSection.tsx
│   ├── PricingCard.tsx
│   ├── PortfolioGrid.tsx
│   ├── PortfolioCard.tsx
│   ├── BlogCard.tsx
│   ├── ContactForm.tsx
│   ├── FAQAccordion.tsx
│   └── CTASection.tsx
│
├── dashboard/                      # Customer dashboard components
│   ├── DashboardSidebar.tsx
│   ├── DashboardHeader.tsx
│   ├── OrderCard.tsx
│   ├── OrderStatusBadge.tsx
│   ├── OrderTimeline.tsx
│   ├── FileUploader.tsx
│   ├── ReviewForm.tsx
│   ├── WishlistCard.tsx
│   ├── TicketThread.tsx
│   ├── NotificationItem.tsx
│   └── StatCard.tsx
│
└── admin/                          # Admin dashboard components
    ├── AdminSidebar.tsx
    ├── AdminHeader.tsx
    ├── DashboardWidget.tsx
    ├── RevenueChart.tsx
    ├── OrdersChart.tsx
    ├── OrdersTable.tsx
    ├── CustomersTable.tsx
    ├── ServiceForm.tsx
    ├── BlogEditor.tsx
    ├── CouponForm.tsx
    ├── TicketManager.tsx
    ├── ActivityLogTable.tsx
    └── ReportExporter.tsx
```

---

## Lib Directory

```
lib/
├── prisma.ts                       # Prisma client singleton
├── supabase/
│   ├── client.ts                   # Browser Supabase client
│   └── server.ts                   # Server Supabase client
├── auth.ts                         # getAuthUser, requireAuth, requireRole
├── utils.ts                        # cn(), formatDate(), formatCurrency()
├── validations/
│   ├── auth.ts                     # Zod schemas for auth
│   ├── service.ts                  # Zod schemas for services
│   ├── order.ts                    # Zod schemas for orders
│   └── ...
└── actions/
    ├── auth.ts
    ├── services.ts
    ├── orders.ts
    ├── reviews.ts
    ├── tickets.ts
    ├── blog.ts
    ├── notifications.ts
    └── wishlist.ts
```

---

## Other Directories

```
hooks/
├── useAuth.ts
├── useNotifications.ts
├── useCart.ts (future)
└── useDebounce.ts

store/
├── useNotificationStore.ts
├── useThemeStore.ts
└── useCartStore.ts (future)

types/
├── index.ts                        # All shared types / interfaces
├── database.ts                     # Prisma-derived types
└── api.ts                          # Action result types

prisma/
├── schema.prisma
├── seed.ts
└── migrations/
```
