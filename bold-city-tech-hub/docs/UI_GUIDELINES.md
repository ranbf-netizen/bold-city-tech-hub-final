# UI Guidelines

Design style: **Minimal · Modern · Professional · Apple-inspired · Glassmorphism**

---

## Design Philosophy

> "Every pixel is intentional. Every interaction is smooth. Every screen feels premium."

- **Clean over cluttered** — whitespace is a design element
- **Motion adds meaning** — animate with purpose, never decoration
- **Mobile first** — design for 375px, enhance for 1440px
- **Consistent rhythm** — same spacing scale everywhere
- **Accessible by default** — WCAG AA minimum

---

## Color System

See `COLOR_SYSTEM.md` for full token definitions.

| Role | Value | Usage |
|------|-------|-------|
| Primary | `#2563EB` (Blue 600) | CTAs, links, active states |
| Primary Dark | `#1E3A5F` (Navy) | Header bg, dark accents |
| Accent | `#06B6D4` (Cyan 500) | Highlights, badges, gradients |
| Background | `#F8FAFC` | Page background (light) |
| Surface | `#FFFFFF` | Cards, modals |
| Text Primary | `#0F172A` | Headings |
| Text Secondary | `#475569` | Body copy |
| Text Muted | `#94A3B8` | Captions, placeholders |
| Success | `#10B981` | Completed, success states |
| Warning | `#F59E0B` | Pending, warning states |
| Error | `#EF4444` | Errors, destructive |
| Border | `#E2E8F0` | Card borders, dividers |

---

## Typography

See `TYPOGRAPHY.md` for full type scale.

- **Display / Headings:** Inter (700–800 weight)
- **Body:** Inter (400–500 weight)
- **Mono / Code:** JetBrains Mono

Loaded via `next/font` for zero layout shift.

---

## Spacing Scale

Base unit: `4px`

```
space-1:  4px    (micro gaps, icons)
space-2:  8px    (tight inline)
space-3:  12px   (button padding-y)
space-4:  16px   (default gap)
space-6:  24px   (card padding)
space-8:  32px   (section gaps)
space-12: 48px   (large section padding)
space-16: 64px   (section top/bottom)
space-24: 96px   (hero padding)
```

---

## Glassmorphism Style

Used for: cards on gradient/image backgrounds, hero overlays, modals on dark bg.

```css
/* Glassmorphism card */
background: rgba(255, 255, 255, 0.08);
backdrop-filter: blur(20px);
-webkit-backdrop-filter: blur(20px);
border: 1px solid rgba(255, 255, 255, 0.15);
border-radius: 16px;
box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
```

**Use sparingly** — not every card. Reserved for:
- Hero section overlays
- Floating navigation (scrolled state)
- Featured service cards on gradient backgrounds
- Stats section

---

## Border Radius

```
rounded-sm:   4px   (badges, tags)
rounded-md:   8px   (inputs, small buttons)
rounded-lg:   12px  (standard cards)
rounded-xl:   16px  (large cards, modals)
rounded-2xl:  24px  (hero cards, feature blocks)
rounded-full: 9999px (avatars, pills)
```

---

## Shadows

```
shadow-sm:    0 1px 2px rgba(0,0,0,0.05)         (subtle lift)
shadow-md:    0 4px 6px rgba(0,0,0,0.07)          (cards)
shadow-lg:    0 10px 15px rgba(0,0,0,0.10)        (dropdowns)
shadow-xl:    0 20px 25px rgba(0,0,0,0.10)        (modals)
shadow-glow:  0 0 20px rgba(37,99,235,0.3)        (CTA hover)
shadow-glass: 0 8px 32px rgba(0,0,0,0.12)         (glass cards)
```

---

## Animation Guidelines (Framer Motion)

### Timing

```ts
const transition = {
  duration: 0.2,      // snappy UI (buttons, toggles)
  ease: 'easeOut',
};

const pageTransition = {
  duration: 0.4,
  ease: [0.25, 0.46, 0.45, 0.94], // cubic bezier
};
```

### Patterns

| Pattern | Duration | Use |
|---------|----------|-----|
| Button hover scale | 0.15s | Subtle lift |
| Card hover shadow | 0.2s | Depth on hover |
| Page fade-in | 0.4s | Route transitions |
| Staggered list | 0.05s stagger | Feature lists, cards |
| Modal enter | 0.3s scale + fade | Modals, dialogs |
| Toast slide | 0.25s slide in | Notifications |
| Skeleton pulse | 1.5s | Loading states |

### Rules
- Respect `prefers-reduced-motion` — wrap all animations
- Never animate more than 3 properties at once
- Stagger lists by `0.05s` max (too much = feels slow)
- Page transitions: fade + slight Y translate only

---

## Component Visual Standards

### Buttons
- Primary: solid blue, white text, `rounded-lg`
- On hover: `scale(1.02)` + glow shadow
- Loading: spinner replaces text, disabled

### Cards
- `rounded-xl` or `rounded-2xl`
- `shadow-md` default, `shadow-lg` on hover
- `transition-all duration-200`
- Border: `1px solid border-color`

### Inputs
- `rounded-lg`, `border`, focus ring `ring-2 ring-primary`
- Clear label above (never inside as sole label)
- Error state: red border + red helper text

### Navigation
- Sticky header, blur background on scroll
- Active link: blue color + subtle bottom border
- Mobile: full-screen drawer from left

---

## Dark Mode

All colors defined as CSS variables with light/dark variants.
Toggle via user preference (stored in `localStorage`) or system preference.

Dark mode key changes:
- Background: `#0F172A` (slate 900)
- Surface: `#1E293B` (slate 800)
- Border: `#334155` (slate 700)
- Glass bg: `rgba(15, 23, 42, 0.8)`

---

## Responsive Breakpoints

```
sm:  640px   (large phones)
md:  768px   (tablets)
lg:  1024px  (small laptops)
xl:  1280px  (desktops)
2xl: 1536px  (large screens)
```

Grid columns: 1 (mobile) → 2 (md) → 3 (lg) → 4 (xl)
