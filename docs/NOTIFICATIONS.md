# Notifications

> **Phase:** Partial (Phase 3 — in-app only) · Email + Push (Phase 6+)

---

## Notification Channels

| Channel | Phase | Status |
|---------|-------|--------|
| In-app (database) | Phase 3 | ✅ Planned |
| Email | Phase 6 | 🔜 Future |
| Browser push | Phase 6 | 🔜 Future |
| SMS | Future | 🔜 Future |

---

## In-App Notifications (Phase 3)

### Architecture

Notifications stored in the `notifications` table. Fetched on page load and polled every 60 seconds (or via Supabase Realtime in Phase 6).

### Notification Bell Component

```
[🔔 3]  ← badge count of unread
  ↓ click
┌────────────────────────────────┐
│ Notifications              Mark all read │
├────────────────────────────────┤
│ 🔵 Your order #001 has been   │
│    confirmed. — 2 mins ago     │
├────────────────────────────────┤
│ ✅ Order #002 is complete!     │
│    Download your files now.    │
├────────────────────────────────┤
│  View all notifications →      │
└────────────────────────────────┘
```

### Trigger Map

| Event | Who Gets It | Type |
|-------|-------------|------|
| New order placed | Customer + Admin | ORDER_UPDATE |
| Order confirmed | Customer | ORDER_UPDATE |
| Order processing | Customer | ORDER_UPDATE |
| Waiting for client | Customer | ORDER_UPDATE |
| Order completed | Customer | ORDER_UPDATE |
| Order cancelled | Customer | ORDER_UPDATE |
| Support ticket reply | Customer | SUPPORT_REPLY |
| New ticket opened | Admin | SUPPORT_REPLY |
| New announcement | All users | ANNOUNCEMENT |
| System event | Relevant user | SYSTEM |

### Creating a Notification

```ts
// lib/actions/notifications.ts
async function createNotification({
  userId,
  type,
  title,
  message,
  link,
}: CreateNotificationInput) {
  await prisma.notification.create({
    data: { userId, type, title, message, link },
  });
}

// Example: after updating order status
await createNotification({
  userId: order.userId,
  type: 'ORDER_UPDATE',
  title: 'Order confirmed',
  message: `Your order ${order.orderNumber} has been confirmed.`,
  link: `/dashboard/orders/${order.id}`,
});
```

---

## Email Notifications (Future — Phase 6)

**Provider:** Resend (`resend.com`) — modern, developer-friendly, great deliverability.

```bash
pnpm add resend
```

### Email Templates (React Email)

```bash
pnpm add @react-email/components react-email
```

Templates to build:
- `OrderConfirmation.tsx`
- `OrderCompleted.tsx`
- `OrderCancelled.tsx`
- `WelcomeEmail.tsx`
- `SupportTicketReply.tsx`
- `PasswordReset.tsx` (replaces Supabase default)
- `Announcement.tsx`

### Email Sending Pattern

```ts
import { Resend } from 'resend';
import { OrderConfirmation } from '@/emails/OrderConfirmation';

const resend = new Resend(process.env.RESEND_API_KEY);

await resend.emails.send({
  from: 'Bold City Tech Hub <noreply@boldcitytechhub.com>',
  to: customer.email,
  subject: `Order ${order.orderNumber} Confirmed`,
  react: <OrderConfirmation order={order} customer={customer} />,
});
```

---

## Browser Push Notifications (Future)

Implementation via **Web Push API** + service worker.

Libraries: `web-push` (server) + browser `Notification` API.

Flow:
1. User grants permission in browser
2. Browser generates push subscription
3. Subscription saved to DB linked to user
4. Server sends push when event triggers
5. Service worker receives + shows notification

> Only implement after in-app + email are solid. Browser push has lower engagement than email.

---

## SMS Notifications (Future)

**Provider:** Twilio or Africa's Talking (better for Ghana)

Use sparingly:
- Order completed (with download link)
- Critical security alerts

Cost consideration: SMS costs per message — make opt-in only.
