# Roadmap

Development roadmap for Bold City Tech Hub.

---

## Phase 1 — Planning & Foundation (Current)

**Goal:** Complete all documentation and architecture before writing application code.

- [x] PROJECT_OVERVIEW.md
- [x] SYSTEM_ARCHITECTURE.md
- [x] DATABASE_SCHEMA.md
- [x] AUTHENTICATION_FLOW.md
- [x] USER_FLOW.md
- [x] ADMIN_FLOW.md
- [x] API_DOCUMENTATION.md
- [x] FOLDER_STRUCTURE.md
- [x] UI_GUIDELINES.md
- [x] COMPONENT_LIBRARY.md
- [x] COLOR_SYSTEM.md
- [x] TYPOGRAPHY.md
- [x] ROADMAP.md
- [x] DEPLOYMENT_GUIDE.md
- [x] SECURITY.md
- [x] TESTING.md
- [x] SEO.md
- [x] PERFORMANCE.md
- [x] CHANGELOG.md

**Deliverables:** Fully documented `docs/` folder.

---

## Phase 2 — Foundation & Authentication

**Goal:** Working app skeleton with auth, database, layouts, navigation.

### Setup
- [ ] Initialize Next.js 15 project with TypeScript + pnpm
- [ ] Configure Tailwind CSS + shadcn/ui
- [ ] Setup Prisma + Supabase connection
- [ ] Run initial migration (all tables)
- [ ] Seed database (categories, services, FAQs, testimonials)
- [ ] Configure environment variables

### Authentication
- [ ] Supabase Auth integration
- [ ] Register page + Server Action
- [ ] Login page + Server Action
- [ ] Logout + middleware
- [ ] Forgot password + Reset password
- [ ] Email verification page
- [ ] Auth middleware (route protection)
- [ ] `lib/auth.ts` helper functions

### Layouts & Navigation
- [ ] Root layout (fonts, providers, dark mode)
- [ ] Marketing layout (Navbar + Footer)
- [ ] Auth layout (centered)
- [ ] Dashboard layout (sidebar + header)
- [ ] Admin layout (admin sidebar + header)
- [ ] Navbar (desktop + mobile)
- [ ] Footer
- [ ] Dark mode toggle

---

## Phase 3 — Customer Dashboard

**Goal:** Full customer portal.

### Pages
- [ ] `/dashboard` — overview with stats
- [ ] `/dashboard/orders` — order list
- [ ] `/dashboard/orders/[id]` — order detail + tracking
- [ ] `/dashboard/profile` — edit profile + avatar
- [ ] `/dashboard/wishlist` — saved services
- [ ] `/dashboard/support` — ticket list
- [ ] `/dashboard/support/[id]` — ticket thread
- [ ] `/dashboard/notifications` — all notifications
- [ ] `/dashboard/invoices` — invoice list + download

### Features
- [ ] Order placement flow (from service detail)
- [ ] File upload (customer uploads)
- [ ] File download (delivery files)
- [ ] Notification system (in-app)
- [ ] Review submission
- [ ] Wishlist toggle
- [ ] Coupon code apply

---

## Phase 4 — Admin Dashboard

**Goal:** Full admin management backend.

### Pages
- [ ] `/admin` — dashboard with widgets + charts
- [ ] `/admin/orders` — full order management
- [ ] `/admin/customers` — customer directory
- [ ] `/admin/services` — CRUD services
- [ ] `/admin/categories` — CRUD categories
- [ ] `/admin/portfolio` — CRUD portfolio
- [ ] `/admin/blog` — blog management
- [ ] `/admin/coupons` — coupon management
- [ ] `/admin/testimonials` — manage testimonials
- [ ] `/admin/faqs` — manage FAQs
- [ ] `/admin/support` — ticket management
- [ ] `/admin/announcements` — announcements
- [ ] `/admin/reports` — analytics charts
- [ ] `/admin/media` — file browser
- [ ] `/admin/roles` — user roles (Super Admin)
- [ ] `/admin/logs` — activity logs
- [ ] `/admin/settings` — site settings

---

## Phase 5 — Public Marketplace

**Goal:** Full public-facing website.

### Pages
- [ ] `/` — Homepage (hero, services, portfolio, testimonials, CTA)
- [ ] `/services` — Services marketplace with search + filter
- [ ] `/services/[slug]` — Service detail + order flow
- [ ] `/portfolio` — Portfolio grid
- [ ] `/pricing` — Pricing page
- [ ] `/about` — About page
- [ ] `/blog` — Blog listing
- [ ] `/blog/[slug]` — Blog post
- [ ] `/contact` — Contact form
- [ ] `/faq` — FAQ accordion
- [ ] `/privacy-policy` — Privacy page
- [ ] `/terms` — Terms page

### Features
- [ ] Live search (services)
- [ ] Category filtering
- [ ] Price sorting
- [ ] Recently viewed (localStorage)
- [ ] Service detail page — reviews, order form, file upload

---

## Phase 6 — Polish, Testing & Deployment

**Goal:** Production-ready, performant, tested, deployed.

### UI Polish
- [ ] Framer Motion animations throughout
- [ ] Loading skeletons for all data-loading sections
- [ ] Error boundaries on all routes
- [ ] Empty states for all lists
- [ ] Toast notifications system
- [ ] Responsive review + mobile testing

### Performance
- [ ] Image optimization (next/image everywhere)
- [ ] Bundle analysis + optimization
- [ ] Static/ISR for all public pages
- [ ] Core Web Vitals check

### SEO
- [ ] Metadata on all pages
- [ ] Sitemap.xml
- [ ] robots.txt
- [ ] Structured data (services, blog, organization)
- [ ] OG images

### Testing
- [ ] Unit tests for utilities + validations
- [ ] Component tests for key components
- [ ] E2E tests for critical flows (signup, order, admin)
- [ ] Accessibility audit

### Deployment
- [ ] Vercel project setup
- [ ] Environment variables configured
- [ ] Production domain connected
- [ ] Error monitoring (Sentry)
- [ ] Analytics setup

---

## Future Phases

### Payments
- Stripe integration
- Invoice PDF generation
- Refund handling

### Notifications
- Email notifications (Resend)
- Browser push notifications
- SMS (Twilio)

### Advanced Features
- Referral system
- Subscription plans
- Multi-language support
- Advanced analytics dashboard
- Affiliate management
