# Email System

> **Phase:** Future (Phase 6)
> **Provider:** Resend + React Email

---

## Architecture

```
Event triggers (order update, registration, etc.)
  → Server Action calls sendEmail()
  → Resend API sends via verified domain
  → Email arrives in customer inbox
  → (Optional) Resend webhook logs delivery status
```

---

## Setup

```bash
pnpm add resend @react-email/components react-email
```

### Domain Configuration

1. Verify `boldcitytechhub.com` in Resend dashboard
2. Add DNS records (SPF, DKIM, DMARC) — Resend provides these
3. From address: `Bold City Tech Hub <noreply@boldcitytechhub.com>`
4. Reply-to: `support@boldcitytechhub.com`

### Environment Variables

```bash
RESEND_API_KEY=re_...
EMAIL_FROM="Bold City Tech Hub <noreply@boldcitytechhub.com>"
```

---

## Email Templates

All templates in `/emails/` using React Email:

### Template List

| Template | File | Trigger |
|----------|------|---------|
| Welcome | `Welcome.tsx` | User registers |
| Email Verification | `VerifyEmail.tsx` | Registration (Supabase) |
| Password Reset | `PasswordReset.tsx` | Forgot password |
| Order Confirmation | `OrderConfirmation.tsx` | Order placed |
| Order Status Update | `OrderStatusUpdate.tsx` | Status changes |
| Order Completed | `OrderCompleted.tsx` | Order marked complete |
| Order Cancelled | `OrderCancelled.tsx` | Order cancelled |
| Support Reply | `SupportReply.tsx` | Admin replies to ticket |
| Ticket Opened | `TicketOpened.tsx` | Customer opens ticket (admin) |
| Announcement | `Announcement.tsx` | Admin broadcast |
| Invoice | `Invoice.tsx` | Sent with completed order |

---

## Base Template Design

```tsx
// emails/layouts/BaseLayout.tsx
import {
  Body, Container, Head, Html, Img, Preview, Section, Text
} from '@react-email/components';

export function BaseLayout({ preview, children }) {
  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: '#F8FAFC', fontFamily: 'Inter, sans-serif' }}>
        <Container style={{ maxWidth: '600px', margin: '0 auto' }}>
          {/* Header */}
          <Section style={{ backgroundColor: '#1E3A5F', padding: '24px', textAlign: 'center' }}>
            <Img src="https://boldcitytechhub.com/logo-white.png" height={40} alt="Bold City Tech Hub" />
          </Section>

          {/* Content */}
          <Section style={{ backgroundColor: '#FFFFFF', padding: '32px' }}>
            {children}
          </Section>

          {/* Footer */}
          <Section style={{ padding: '24px', textAlign: 'center' }}>
            <Text style={{ color: '#94A3B8', fontSize: '12px' }}>
              © {new Date().getFullYear()} Bold City Tech Hub. All rights reserved.
            </Text>
            <Text style={{ color: '#94A3B8', fontSize: '12px' }}>
              <a href="{unsubscribe_url}">Unsubscribe</a>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
```

---

## Sending Emails

```ts
// lib/email.ts
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendEmail({
  to,
  subject,
  react,
}: {
  to: string;
  subject: string;
  react: React.ReactElement;
}) {
  const { data, error } = await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to,
    subject,
    react,
  });

  if (error) {
    console.error('Email error:', error);
    // Don't throw — email failure shouldn't break the main flow
    // Log to activity_logs instead
  }

  return data;
}

// Usage
await sendEmail({
  to: customer.email,
  subject: `Order ${order.orderNumber} is complete!`,
  react: <OrderCompleted order={order} downloadUrl={signedUrl} />,
});
```

---

## Email Preview (Development)

```bash
pnpm email dev
# Opens React Email preview at http://localhost:3001
```

---

## Delivery & Reliability

- Wrap all `sendEmail()` calls in try/catch — never let email failure break UX
- Log email sends in `activity_logs` for debugging
- Consider a queue (Inngest/Trigger.dev) for high-volume sends
- Monitor delivery rate in Resend dashboard
