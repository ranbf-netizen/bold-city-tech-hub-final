# Security

Security architecture for Bold City Tech Hub.

---

## Threat Model

| Asset | Threat | Mitigation |
|-------|--------|-----------|
| User credentials | Brute force, phishing | Rate limiting, Supabase auth, no raw passwords |
| User data (PII) | Unauthorized access | Row-level auth + Prisma guards |
| Orders/payments | Manipulation | Server-side validation, auth checks |
| File uploads | Malware, oversized files | Type + size validation, Supabase Storage |
| Admin panel | Unauthorized admin access | Role middleware, server action guards |
| Database | SQL injection | Prisma (parameterized queries always) |
| API endpoints | Scraping, abuse | Rate limiting |

---

## Authentication Security

- **Passwords:** Managed entirely by Supabase (bcrypt under the hood). We never touch or store raw passwords.
- **Sessions:** httpOnly cookies set by Supabase — not accessible to JavaScript
- **Email verification:** Required before full account access
- **Password reset:** Time-limited tokens via Supabase, one-use only
- **Rate limiting on auth:** Supabase enforces limits on login attempts

---

## Authorization

### Rule: Every Server Action validates auth

```ts
// ✅ Correct — always check first
export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  const user = await requireAuth();           // throws if not logged in
  if (user.role !== 'ADMIN') throw new Error('Forbidden');
  // ... proceed
}

// ❌ Wrong — never trust client-side role checks alone
```

### Rule: Users can only access their own data

```ts
// Always scope DB queries to the current user's ID
const orders = await prisma.order.findMany({
  where: {
    userId: user.id,  // ← this is non-negotiable
  },
});
```

---

## Input Validation

Every Server Action validates input with **Zod** before touching the database:

```ts
const CreateOrderSchema = z.object({
  serviceId: z.string().uuid(),
  quantity: z.number().int().min(1).max(100),
  notes: z.string().max(1000).optional(),
});

const parsed = CreateOrderSchema.safeParse(input);
if (!parsed.success) return { error: 'Invalid input' };
```

**Rules:**
- Validate on server — never trust client validation alone
- Sanitize string inputs: trim whitespace, enforce max lengths
- Validate file types and sizes before accepting uploads

---

## HTTP Security Headers

Set via `next.config.ts`:

```ts
const securityHeaders = [
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-eval' 'unsafe-inline'",  // Next.js needs unsafe-eval in dev
      "style-src 'self' 'unsafe-inline' fonts.googleapis.com",
      "font-src 'self' fonts.gstatic.com",
      "img-src 'self' data: blob: *.supabase.co *.supabase.in",
      "connect-src 'self' *.supabase.co *.supabase.in wss://*.supabase.co",
    ].join('; '),
  },
];
```

---

## XSS Prevention

- React escapes all output by default — never use `dangerouslySetInnerHTML` unless content is sanitized
- Blog content: sanitize HTML with `DOMPurify` before rendering
- Never render raw user-generated HTML

---

## CSRF Protection

- Server Actions use Next.js's built-in CSRF protection (origin validation)
- Supabase uses `SameSite=Lax` cookies by default
- API routes validate `Origin` header for state-changing requests

---

## File Upload Security

```ts
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

// Validate before upload
if (!ALLOWED_TYPES.includes(file.type)) throw new Error('File type not allowed');
if (file.size > MAX_FILE_SIZE) throw new Error('File too large');
```

Supabase Storage bucket policies enforce:
- `order-files` and `delivery-files` buckets: private (no public URL)
- Files served via signed URLs (expire in 1 hour)

---

## Environment Variables

- All secrets in `.env.local` — **never committed to git**
- `.env.example` committed with placeholder values only
- `NEXT_PUBLIC_*` variables are safe for client — contain no secrets
- `SUPABASE_SERVICE_ROLE_KEY` used only in server code — never exposed to client

---

## Rate Limiting

| Endpoint | Limit |
|----------|-------|
| Auth (login/register) | 10 requests/minute (Supabase) |
| API routes | 100 requests/minute (middleware) |
| File uploads | 10 uploads/minute |
| Contact form | 5 submissions/minute |

Implement in `middleware.ts` using Upstash Redis (Phase 6) or Vercel's built-in rate limiting.

---

## Audit Logging

Every significant admin action logged to `activity_logs`:

```ts
await prisma.activityLog.create({
  data: {
    userId: user.id,
    action: 'updated_order_status',
    entity: 'order',
    entityId: orderId,
    metadata: { from: oldStatus, to: newStatus },
    ipAddress: request.headers.get('x-forwarded-for'),
  },
});
```

---

## Security Checklist (Pre-Launch)

- [ ] HTTPS enforced (Vercel auto-handles)
- [ ] Security headers configured in `next.config.ts`
- [ ] All Server Actions have auth checks
- [ ] All DB queries scoped to current user
- [ ] Input validated with Zod on every action
- [ ] File uploads validated (type + size)
- [ ] Delivery files served via signed URLs only
- [ ] No secrets in client-side code or git history
- [ ] Rate limiting on auth + public endpoints
- [ ] Error messages don't expose stack traces in production
- [ ] Activity logging on all admin actions
- [ ] `npm audit` / `pnpm audit` clean
