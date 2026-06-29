# Payments

> **Phase:** Future (Phase 5+)
> **Status:** Architecture planned. Implementation pending.

---

## Payment Strategy

Bold City Tech Hub will support:

1. **Manual payment** (Phase 5 MVP) — admin manually marks orders as paid
2. **Stripe** (Future) — card payments, subscriptions, refunds
3. **Mobile Money** (Future) — MTN MoMo, Telecel Cash (Ghana market)

---

## Phase 5 MVP: Manual Payment Flow

```
1. Customer places order → status: PENDING
2. Admin reviews order → contacts customer via support/WhatsApp
3. Customer pays via bank transfer / MoMo
4. Admin confirms payment → updates Payment record:
   { status: 'paid', method: 'manual', transactionRef: '...' }
5. Admin updates order status → CONFIRMED → begins work
```

This lets the platform launch and generate revenue before integrating a payment gateway.

---

## Future: Stripe Integration

### Architecture Plan

```
Customer clicks "Pay Now"
  → Frontend: Stripe.js creates PaymentIntent (via Server Action)
  → Stripe hosted checkout (or Elements embedded)
  → Payment succeeds
  → Stripe sends webhook → /api/webhooks/stripe
  → Webhook: verify signature → update Payment + Order in DB
  → Customer redirected to /dashboard/orders/[id]
```

### Tables Needed

`payments` table already in schema — add:
- `stripePaymentIntentId` column
- `stripeCustomerId` on `users` table

### Environment Variables (Future)

```bash
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

### Webhook Handler (`/api/webhooks/stripe`)

```ts
// Events to handle:
// payment_intent.succeeded → mark payment paid, confirm order
// payment_intent.payment_failed → mark payment failed, notify customer
// charge.refunded → mark refunded, update order status
```

---

## Future: Mobile Money (Ghana)

Providers to consider:
- **Paystack** — supports MTN MoMo, Telecel Cash, Visa/Mastercard
- **Hubtel** — Ghana-specific, mobile money focus
- **Flutterwave** — Pan-Africa, supports MoMo

**Recommended:** Paystack (best Ghana coverage + developer experience)

---

## Invoice Generation

```ts
// Generate PDF invoices using @react-pdf/renderer or puppeteer
// Store in Supabase Storage under /invoices/[orderId].pdf
// Serve via signed URL from /dashboard/invoices
```

Invoice contents:
- Bold City Tech Hub letterhead
- Invoice number + date
- Customer name + address
- Service(s) ordered with quantities and prices
- Subtotal, discount, total
- Payment status + method
- "Thank you" footer

---

## Refund Policy (to document in Terms of Service)

- Refunds within 24 hours of order if work not started
- Partial refund if work partially completed
- No refund on digital products (subscriptions, accounts) once delivered
- Process: Admin manually processes refund + updates order status to REFUNDED
