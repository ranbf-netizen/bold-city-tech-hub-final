# Admin Flow

All flows for the **Admin** and **Super Admin** roles.

---

## Admin Navigation

```
/admin                        → Dashboard (overview)
/admin/orders                 → All orders
/admin/orders/[id]            → Order detail + management
/admin/customers              → Customer list
/admin/customers/[id]         → Customer detail
/admin/services               → Service management
/admin/services/new           → Create service
/admin/services/[id]/edit     → Edit service
/admin/categories             → Category management
/admin/portfolio              → Portfolio management
/admin/blog                   → Blog management
/admin/blog/new               → New blog post
/admin/coupons                → Coupon management
/admin/testimonials           → Manage testimonials
/admin/faqs                   → FAQ management
/admin/support                → Support tickets
/admin/support/[id]           → Ticket thread
/admin/announcements          → Announcements
/admin/reports                → Revenue & analytics reports
/admin/media                  → Media library
/admin/settings               → Site settings
/admin/roles                  → Role management (Super Admin only)
/admin/logs                   → Activity logs
```

---

## Dashboard Widgets

```
┌──────────────────────────────────────────────────┐
│  💰 Revenue (month)   📦 Orders   👥 Customers   │
│  📈 Visitors          ⏳ Pending  ✅ Completed    │
├──────────────────────────────────────────────────┤
│  Monthly Sales Chart (Recharts)                  │
├──────────────────────────────────────────────────┤
│  Recent Orders Table                             │
│  [Order #] [Customer] [Service] [Status] [Date]  │
├──────────────────────────────────────────────────┤
│  Pending Orders (action needed)                  │
├──────────────────────────────────────────────────┤
│  Quick Actions                                   │
│  [New Service] [View Tickets] [Add Blog Post]    │
└──────────────────────────────────────────────────┘
```

---

## Flow 1: Managing an Order

```
[/admin/orders]
  ↓ Filtered/sortable table: All | Pending | Processing | Completed
  ↓ Clicks order row
[/admin/orders/[id]]
  ↓ Full order detail:
     - Customer info
     - Services ordered
     - Files uploaded by customer
     - Current status
     - Payment status
  ↓ Actions:
     - Update status → dropdown → confirms → notification sent
     - Add admin notes (internal only)
     - Upload delivery files
     - Send message to customer (via support ticket or notification)
     - Mark payment as received
     - Process refund (status → REFUNDED)
```

---

## Flow 2: Managing Services

```
[/admin/services]
  ↓ Table of all services with category, price, status, featured toggle
  ↓ "New Service" button
[/admin/services/new]
  ↓ Form:
     - Category (dropdown)
     - Name, Slug (auto-generated)
     - Short description, Full description (rich text)
     - Price, Discount price
     - Delivery days
     - Thumbnail upload
     - Requires files? (toggle)
     - Active / Featured toggles
     - SEO: meta title, meta description
  ↓ Save → Server Action: createService()
  ↓ Redirect to service list with success toast

Edit: same form pre-filled
Delete: soft delete (isActive = false) or hard delete with confirmation
```

---

## Flow 3: Managing Blog

```
[/admin/blog]
  ↓ Table: title, status, published date, actions
  ↓ "New Post" button
[/admin/blog/new]
  ↓ Form:
     - Title → auto-generates slug
     - Cover image upload
     - Excerpt
     - Content (rich text editor — Tiptap or similar)
     - Tags
     - Published? toggle
     - SEO: meta title, meta description
  ↓ Save as draft or Publish
```

---

## Flow 4: Handling Support Tickets

```
[/admin/support]
  ↓ Table: subject, customer, status, priority, date
  ↓ Filter: Open | In Progress | Resolved | Closed
  ↓ Clicks ticket
[/admin/support/[id]]
  ↓ Thread view (like messaging)
  ↓ Admin types reply → Server Action: replyToTicket()
  ↓ Customer receives notification
  ↓ Admin can:
     - Change status
     - Change priority
     - Attach files
     - Close ticket
```

---

## Flow 5: Analytics & Reports

```
[/admin/reports]
  ↓ Date range picker
  ↓ Revenue overview: total, this month, last month, % change
  ↓ Orders: total, by status (pie chart)
  ↓ Top services by revenue (bar chart)
  ↓ New customers over time (line chart)
  ↓ Export to CSV button
```

---

## Flow 6: Coupon Management

```
[/admin/coupons]
  ↓ Table: code, type, value, usage, expiry, active toggle
  ↓ "New Coupon" button
  ↓ Form:
     - Code (uppercase, auto-suggested)
     - Type: % or fixed amount
     - Value
     - Min order value
     - Usage limit
     - Expiry date
     - Active toggle
```

---

## Super Admin Exclusive

```
[/admin/roles]
  ↓ View all users with current role
  ↓ Change role: CUSTOMER → ADMIN or vice versa
  ↓ Cannot remove own Super Admin role (protected)

[/admin/settings]
  ↓ Site name, tagline, logo upload
  ↓ Contact email, phone, address
  ↓ Social media links
  ↓ Maintenance mode toggle
  ↓ Default currency

[/admin/logs]
  ↓ Full activity log: who did what, when, on what entity
  ↓ Filterable by user, action type, date range
```

---

## Notification Triggers (Admin receives)

| Trigger | Message |
|---------|---------|
| New order | "New order #001 from [customer]" |
| New support ticket | "New ticket from [customer]: [subject]" |
| New review | "New review on [Service Name]" |
| New registration | "New customer registered: [email]" |
