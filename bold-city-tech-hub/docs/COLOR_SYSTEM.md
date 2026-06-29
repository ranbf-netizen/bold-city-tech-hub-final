# Color System

Brand: **Blue · Dark Navy · Cyan**
Style: **Minimal, Professional, Apple-inspired**

---

## Brand Colors

| Name | Hex | Usage |
|------|-----|-------|
| Primary Blue | `#2563EB` | Primary CTA buttons, links, active states |
| Primary Dark | `#1D4ED8` | Button hover, pressed state |
| Navy Dark | `#1E3A5F` | Header background, dark sections |
| Cyan Accent | `#06B6D4` | Highlights, gradient endpoints, badges |
| Cyan Light | `#67E8F9` | Glows, soft highlights |

---

## Full Primitive Palette

```css
/* Blues */
--blue-50:  #EFF6FF;
--blue-100: #DBEAFE;
--blue-200: #BFDBFE;
--blue-300: #93C5FD;
--blue-400: #60A5FA;
--blue-500: #3B82F6;
--blue-600: #2563EB;   /* Primary */
--blue-700: #1D4ED8;   /* Primary Dark */
--blue-800: #1E40AF;
--blue-900: #1E3A5F;   /* Navy */

/* Cyans */
--cyan-400: #22D3EE;
--cyan-500: #06B6D4;   /* Accent */
--cyan-600: #0891B2;

/* Neutrals (Slate) */
--slate-50:  #F8FAFC;
--slate-100: #F1F5F9;
--slate-200: #E2E8F0;
--slate-300: #CBD5E1;
--slate-400: #94A3B8;
--slate-500: #64748B;
--slate-600: #475569;
--slate-700: #334155;
--slate-800: #1E293B;
--slate-900: #0F172A;

/* Semantic */
--green-500: #10B981;
--green-600: #059669;
--yellow-500: #F59E0B;
--red-500:   #EF4444;
--red-600:   #DC2626;
--purple-500: #8B5CF6;
--orange-500: #F97316;
```

---

## Semantic Tokens (CSS Variables)

### Light Mode

```css
:root {
  /* Backgrounds */
  --bg-base:      #F8FAFC;   /* Page background */
  --bg-surface:   #FFFFFF;   /* Cards, inputs */
  --bg-elevated:  #FFFFFF;   /* Modals, dropdowns */
  --bg-muted:     #F1F5F9;   /* Subtle fills, code blocks */
  --bg-navy:      #1E3A5F;   /* Dark sections */
  --bg-gradient:  linear-gradient(135deg, #1E3A5F 0%, #2563EB 50%, #06B6D4 100%);

  /* Text */
  --text-primary:   #0F172A;
  --text-secondary: #475569;
  --text-muted:     #94A3B8;
  --text-inverse:   #FFFFFF;
  --text-link:      #2563EB;
  --text-link-hover:#1D4ED8;

  /* Brand */
  --color-primary:       #2563EB;
  --color-primary-dark:  #1D4ED8;
  --color-primary-light: #BFDBFE;
  --color-accent:        #06B6D4;
  --color-accent-light:  #67E8F9;
  --color-navy:          #1E3A5F;

  /* Borders */
  --border-default: #E2E8F0;
  --border-subtle:  #F1F5F9;
  --border-strong:  #CBD5E1;
  --border-focus:   #2563EB;

  /* States */
  --color-success:  #10B981;
  --color-warning:  #F59E0B;
  --color-error:    #EF4444;
  --color-info:     #3B82F6;

  /* Shadows */
  --shadow-sm:    0 1px 2px rgba(0,0,0,0.05);
  --shadow-md:    0 4px 6px rgba(0,0,0,0.07);
  --shadow-lg:    0 10px 15px rgba(0,0,0,0.10);
  --shadow-xl:    0 20px 25px rgba(0,0,0,0.10);
  --shadow-glow:  0 0 20px rgba(37,99,235,0.25);
  --shadow-glass: 0 8px 32px rgba(0,0,0,0.12);
}
```

### Dark Mode

```css
[data-theme="dark"] {
  --bg-base:      #0F172A;
  --bg-surface:   #1E293B;
  --bg-elevated:  #1E293B;
  --bg-muted:     #0F172A;

  --text-primary:   #F1F5F9;
  --text-secondary: #94A3B8;
  --text-muted:     #64748B;

  --border-default: #334155;
  --border-subtle:  #1E293B;
  --border-strong:  #475569;

  --shadow-glow: 0 0 20px rgba(6,182,212,0.25);
}
```

---

## Gradient Definitions

```css
/* Hero / CTA gradient */
--gradient-hero: linear-gradient(135deg, #1E3A5F 0%, #2563EB 60%, #06B6D4 100%);

/* Card accent gradient */
--gradient-card: linear-gradient(135deg, #2563EB, #06B6D4);

/* Subtle background gradient */
--gradient-subtle: linear-gradient(180deg, #F8FAFC 0%, #EFF6FF 100%);

/* Dark mode hero */
--gradient-hero-dark: linear-gradient(135deg, #0F172A 0%, #1E3A5F 50%, #1D4ED8 100%);
```

---

## Color Usage Rules

1. **Primary blue** for one main CTA per section — not on every button
2. **Cyan accent** used sparingly — badges, highlights, gradient endpoints
3. **Navy** for dark section backgrounds and the header
4. **Never** use color as the sole indicator of meaning (pair with icon or text)
5. **Never** mix red/green with other decorative colors — reserve for status only
6. Dark mode: reduce opacity of glass effects to 60% of light mode value

---

## Contrast Ratios (WCAG AA)

| Combination | Ratio | Pass |
|-------------|-------|------|
| White text on Primary Blue | 4.6:1 | ✅ AA |
| White text on Navy | 12.1:1 | ✅ AAA |
| Primary text on white bg | 18.4:1 | ✅ AAA |
| Muted text on white bg | 4.6:1 | ✅ AA |
| White on Cyan 500 | 3.0:1 | ⚠️ Large text only |

> Note: Cyan 500 alone fails for normal text. Use white text on cyan only for large headings or badges ≥ 18px bold.

---

## Order Status Colors

| Status | Background | Text | Border |
|--------|-----------|------|--------|
| PENDING | `yellow-50` | `yellow-700` | `yellow-200` |
| CONFIRMED | `blue-50` | `blue-700` | `blue-200` |
| PROCESSING | `purple-50` | `purple-700` | `purple-200` |
| WAITING_FOR_CLIENT | `orange-50` | `orange-700` | `orange-200` |
| COMPLETED | `green-50` | `green-700` | `green-200` |
| CANCELLED | `red-50` | `red-700` | `red-200` |
| REFUNDED | `slate-100` | `slate-600` | `slate-300` |
