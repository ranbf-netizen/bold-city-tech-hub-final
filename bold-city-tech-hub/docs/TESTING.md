# Testing

Testing strategy for Bold City Tech Hub.

---

## Philosophy

Test behavior, not implementation. Focus on what matters to users and the business.

**Priority:**
1. Critical user flows (E2E)
2. Business logic and Server Actions (integration)
3. Utility functions (unit)
4. UI components (component)

---

## Stack

| Type | Tool |
|------|------|
| Unit + Integration | Vitest |
| Component | Vitest + React Testing Library |
| E2E | Playwright |
| Test DB | Separate Supabase test project |
| Mocking | MSW (Mock Service Worker) |

---

## Setup

```bash
pnpm add -D vitest @vitejs/plugin-react @testing-library/react @testing-library/user-event jsdom
pnpm add -D @playwright/test
```

### `vitest.config.ts`

```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './tests/setup.ts',
    globals: true,
  },
});
```

---

## Unit Tests

**What to test:** Pure utility functions, Zod schemas, date formatters, currency formatters, order number generators.

**Location:** `tests/unit/`

```ts
// tests/unit/utils.test.ts
import { describe, it, expect } from 'vitest';
import { formatCurrency, generateOrderNumber } from '@/lib/utils';

describe('formatCurrency', () => {
  it('formats GHS amounts correctly', () => {
    expect(formatCurrency(1500)).toBe('GHS 1,500.00');
  });
  it('handles zero', () => {
    expect(formatCurrency(0)).toBe('GHS 0.00');
  });
});

describe('generateOrderNumber', () => {
  it('generates a padded order number', () => {
    expect(generateOrderNumber(1)).toBe('BCT-0001');
    expect(generateOrderNumber(42)).toBe('BCT-0042');
  });
});
```

---

## Server Action Tests

**What to test:** Input validation (Zod rejects invalid input), auth checks (unauthenticated request throws), business logic.

**Location:** `tests/actions/`

```ts
// tests/actions/orders.test.ts
import { describe, it, expect, vi } from 'vitest';
import { createOrder } from '@/lib/actions/orders';

// Mock auth
vi.mock('@/lib/auth', () => ({
  requireAuth: vi.fn().mockResolvedValue({ id: 'user-1', role: 'CUSTOMER' }),
}));

describe('createOrder', () => {
  it('rejects invalid service ID', async () => {
    const result = await createOrder({ serviceId: 'not-a-uuid', quantity: 1 });
    expect(result.success).toBe(false);
    expect(result.error).toContain('Invalid');
  });

  it('throws if not authenticated', async () => {
    vi.mocked(requireAuth).mockRejectedValueOnce(new Error('Unauthorized'));
    await expect(createOrder({ serviceId: 'valid-uuid', quantity: 1 })).rejects.toThrow();
  });
});
```

---

## Component Tests

**What to test:** Renders correctly, responds to interactions, shows loading/error/empty states.

**Location:** `tests/components/`

```ts
// tests/components/ServiceCard.test.tsx
import { render, screen } from '@testing-library/react';
import { ServiceCard } from '@/components/marketing/ServiceCard';

const mockService = {
  id: '1',
  name: 'Website Development',
  slug: 'website-development',
  shortDescription: 'Professional websites',
  price: 500,
  deliveryDays: 7,
  thumbnailUrl: null,
  category: { name: 'Web & Software' },
};

describe('ServiceCard', () => {
  it('renders service name and price', () => {
    render(<ServiceCard service={mockService} />);
    expect(screen.getByText('Website Development')).toBeInTheDocument();
    expect(screen.getByText(/GHS 500/)).toBeInTheDocument();
  });

  it('shows discount price when available', () => {
    render(<ServiceCard service={{ ...mockService, discountPrice: 400 }} />);
    expect(screen.getByText(/GHS 400/)).toBeInTheDocument();
    expect(screen.getByText(/GHS 500/)).toHaveClass('line-through');
  });
});
```

---

## E2E Tests (Playwright)

**Location:** `tests/e2e/`

### Critical Flows to Test

```ts
// tests/e2e/auth.spec.ts
test('user can register, verify email, and log in', async ({ page }) => {
  // 1. Go to register
  await page.goto('/register');
  await page.fill('[name="firstName"]', 'Test');
  await page.fill('[name="lastName"]', 'User');
  await page.fill('[name="email"]', 'test@example.com');
  await page.fill('[name="password"]', 'SecurePass123!');
  await page.click('button[type="submit"]');
  // 2. Verify redirect to verify-email page
  await expect(page).toHaveURL('/verify-email');
});

// tests/e2e/order.spec.ts
test('customer can place an order', async ({ page }) => {
  // Login as test customer
  await loginAsCustomer(page);
  // Go to a service
  await page.goto('/services/website-development');
  await page.click('text=Order Now');
  await page.fill('[name="notes"]', 'I need a portfolio website');
  await page.click('text=Place Order');
  // Verify redirect to order confirmation
  await expect(page).toHaveURL(/\/dashboard\/orders\//);
  await expect(page.locator('text=PENDING')).toBeVisible();
});
```

### E2E Test Matrix

| Flow | Test File | Priority |
|------|-----------|---------|
| Register + verify | `auth.spec.ts` | P0 |
| Login + logout | `auth.spec.ts` | P0 |
| Password reset | `auth.spec.ts` | P1 |
| Browse services | `services.spec.ts` | P1 |
| Place order | `order.spec.ts` | P0 |
| Track order | `order.spec.ts` | P1 |
| Admin: update order status | `admin.spec.ts` | P0 |
| Admin: create service | `admin.spec.ts` | P1 |
| Support ticket | `support.spec.ts` | P2 |

---

## Manual QA Checklist (Per Release)

- [ ] Auth flows (register, login, reset)
- [ ] Service browsing + search + filter
- [ ] Order placement + file upload
- [ ] Order tracking (all statuses)
- [ ] Customer dashboard (profile, wishlist, notifications)
- [ ] Admin: order management + status updates
- [ ] Admin: service CRUD
- [ ] Admin: blog CRUD
- [ ] Support ticket open + reply
- [ ] Responsive: iPhone 14, iPad, desktop
- [ ] Dark mode toggle
- [ ] No console errors

---

## Coverage Targets

| Area | Target |
|------|--------|
| Utility functions | 95% |
| Server Actions (validation + auth) | 80% |
| UI Components (key components) | 70% |
| E2E critical flows | 100% |
