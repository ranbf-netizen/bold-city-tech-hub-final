# API Documentation

This project uses **Next.js Server Actions** as the primary mutation layer and **Next.js API Routes** for webhooks and public endpoints.

---

## Architecture Decision

| Use Case | Approach |
|----------|---------|
| CRUD operations (forms, buttons) | Server Actions |
| Public data endpoints | API Routes (`/api/*`) |
| Webhooks (Stripe, email, etc.) | API Routes |
| File uploads | Supabase Storage SDK (client-side) |
| Real-time (future) | Supabase Realtime |

---

## Server Actions

All Server Actions live in `lib/actions/` and follow this pattern:

```ts
'use server';

export async function actionName(input: InputType): Promise<ActionResult> {
  // 1. Auth check
  const user = await requireAuth();

  // 2. Validate input
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.message };

  // 3. Authorization check
  if (user.role !== 'ADMIN') return { error: 'Forbidden' };

  // 4. Business logic / DB operation
  const result = await prisma.something.create({ ... });

  // 5. Log activity
  await logActivity({ userId: user.id, action: 'created_something', entityId: result.id });

  // 6. Revalidate cache / redirect
  revalidatePath('/admin/services');

  return { success: true, data: result };
}
```

---

## Server Actions Reference

### Auth Actions (`lib/actions/auth.ts`)

| Action | Input | Description |
|--------|-------|-------------|
| `registerUser` | email, password, firstName, lastName | Create account |
| `loginUser` | email, password | Sign in |
| `logoutUser` | — | Sign out |
| `requestPasswordReset` | email | Send reset email |
| `resetPassword` | newPassword | Update password |
| `updateProfile` | profileData | Update user profile |
| `updateAvatar` | avatarUrl | Update profile photo |

### Service Actions (`lib/actions/services.ts`)

| Action | Role | Description |
|--------|------|-------------|
| `createService` | ADMIN | Create new service |
| `updateService` | ADMIN | Edit service |
| `deleteService` | ADMIN | Remove service |
| `toggleServiceFeatured` | ADMIN | Feature/unfeature |
| `toggleServiceActive` | ADMIN | Enable/disable |

### Order Actions (`lib/actions/orders.ts`)

| Action | Role | Description |
|--------|------|-------------|
| `createOrder` | CUSTOMER | Place a new order |
| `uploadOrderFile` | CUSTOMER | Upload file to order |
| `updateOrderStatus` | ADMIN | Change order status |
| `addAdminNote` | ADMIN | Internal note on order |
| `uploadDeliveryFile` | ADMIN | Upload completed work |
| `cancelOrder` | CUSTOMER/ADMIN | Cancel order |
| `applyCoupon` | CUSTOMER | Validate + apply coupon |

### Review Actions (`lib/actions/reviews.ts`)

| Action | Role | Description |
|--------|------|-------------|
| `createReview` | CUSTOMER | Submit review |
| `toggleReviewVisibility` | ADMIN | Show/hide review |
| `deleteReview` | ADMIN | Remove review |

### Ticket Actions (`lib/actions/tickets.ts`)

| Action | Role | Description |
|--------|------|-------------|
| `createTicket` | CUSTOMER | Open support ticket |
| `replyToTicket` | ANY | Add message to thread |
| `updateTicketStatus` | ADMIN | Change ticket status |
| `closeTicket` | CUSTOMER/ADMIN | Mark ticket closed |

### Blog Actions (`lib/actions/blog.ts`)

| Action | Role | Description |
|--------|------|-------------|
| `createBlogPost` | ADMIN | Create post |
| `updateBlogPost` | ADMIN | Edit post |
| `publishBlogPost` | ADMIN | Publish / unpublish |
| `deleteBlogPost` | ADMIN | Remove post |

### Notification Actions (`lib/actions/notifications.ts`)

| Action | Role | Description |
|--------|------|-------------|
| `markNotificationRead` | CUSTOMER | Mark one read |
| `markAllRead` | CUSTOMER | Mark all read |
| `createAnnouncement` | ADMIN | Broadcast to all users |

### Wishlist Actions (`lib/actions/wishlist.ts`)

| Action | Role | Description |
|--------|------|-------------|
| `toggleWishlist` | CUSTOMER | Add/remove service |

---

## API Routes

### Public Routes

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/services` | Public services list (for external use) |
| GET | `/api/sitemap` | Dynamic sitemap data |

### Auth Callback

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/auth/callback` | Supabase OAuth / magic link callback |

### Admin Routes (Protected)

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/admin/export/orders` | Export orders CSV |
| GET | `/api/admin/export/customers` | Export customers CSV |

### Future Webhook Routes

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/webhooks/stripe` | Stripe payment events |
| POST | `/api/webhooks/email` | Email delivery events |

---

## Error Response Format

All Server Actions return a consistent shape:

```ts
type ActionResult<T = unknown> =
  | { success: true; data: T }
  | { success: false; error: string }
```

---

## Data Fetching (Server Components)

Server Components fetch data directly via Prisma — no API call needed:

```ts
// app/(dashboard)/orders/page.tsx
const orders = await prisma.order.findMany({
  where: { userId: user.id },
  include: { items: { include: { service: true } } },
  orderBy: { createdAt: 'desc' },
});
```
