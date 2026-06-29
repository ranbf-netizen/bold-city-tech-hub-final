# Typography

Font stack: **Inter** (display + body) · **JetBrains Mono** (code)

---

## Font Loading

```tsx
// app/layout.tsx
import { Inter, JetBrains_Mono } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});
```

---

## Type Scale

```css
/* CSS Variables */
--text-xs:   0.75rem;    /* 12px */
--text-sm:   0.875rem;   /* 14px */
--text-base: 1rem;       /* 16px */
--text-lg:   1.125rem;   /* 18px */
--text-xl:   1.25rem;    /* 20px */
--text-2xl:  1.5rem;     /* 24px */
--text-3xl:  1.875rem;   /* 30px */
--text-4xl:  2.25rem;    /* 36px */
--text-5xl:  3rem;       /* 48px */
--text-6xl:  3.75rem;    /* 60px */
--text-7xl:  4.5rem;     /* 72px */
```

---

## Heading Styles

| Element | Size | Weight | Line Height | Letter Spacing |
|---------|------|--------|-------------|----------------|
| Hero H1 | 5xl–7xl | 800 | 1.0 | -0.03em |
| Page H1 | 4xl–5xl | 700 | 1.1 | -0.02em |
| Section H2 | 3xl–4xl | 700 | 1.2 | -0.015em |
| Card H3 | 2xl | 600 | 1.3 | -0.01em |
| H4 | xl | 600 | 1.4 | 0 |
| H5 | lg | 600 | 1.4 | 0 |
| H6 | base | 600 | 1.5 | 0 |

---

## Body & UI Text

| Style | Size | Weight | Line Height | Use |
|-------|------|--------|-------------|-----|
| Body Large | lg | 400 | 1.75 | Landing page intro |
| Body | base | 400 | 1.625 | Default paragraph |
| Body Small | sm | 400 | 1.5 | Supporting info |
| Label | sm | 500 | 1.25 | Form labels, table headers |
| Caption | xs | 400 | 1.4 | Timestamps, footnotes |
| Overline | xs | 600 | 1.2 | Section eyebrows (uppercase) |
| Button LG | base | 600 | 1 | Large buttons |
| Button MD | sm | 600 | 1 | Default buttons |
| Code | sm | 400 | 1.6 | Inline code |

---

## Tailwind Typography Classes

```
Headings:
  text-7xl font-extrabold tracking-tight   → Hero main
  text-5xl font-bold tracking-tight        → Page H1
  text-4xl font-bold tracking-tight        → Section H2
  text-2xl font-semibold                   → Card H3
  text-xl font-semibold                    → H4

Body:
  text-lg leading-relaxed                  → Body large
  text-base leading-relaxed                → Body default
  text-sm leading-normal text-slate-500    → Muted / secondary
  text-xs text-slate-400                   → Caption

Labels & Overlines:
  text-xs font-semibold uppercase tracking-widest text-cyan-500  → Section eyebrow
  text-sm font-medium                      → Form label
```

---

## Max Prose Width

```css
/* Constrain readable text to optimal line length */
.prose { max-width: 68ch; }
```

---

## Responsive Typography

Hero headline uses `clamp()` for fluid scaling:

```css
.hero-headline {
  font-size: clamp(2.25rem, 6vw, 4.5rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.0;
}
```

---

## Gradient Text (Accent Headings)

Used for key words in section headings:

```css
.gradient-text {
  background: linear-gradient(135deg, #2563EB, #06B6D4);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
```

Usage: `<span className="gradient-text">Bold City</span>`

---

## Writing Style

- Sentence case for all headings and buttons
- No title case except proper names
- Active voice: "Place your order" not "Orders can be placed"
- Specific CTAs: "Start your project" not "Submit"
- Numbers under 10 written out in body copy; numerals for metrics
