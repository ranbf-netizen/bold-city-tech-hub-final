# SEO

Search engine optimization strategy for Bold City Tech Hub.

---

## SEO Goals

| Goal | Target |
|------|--------|
| Primary keyword | "digital services Ghana" / "tech services online" |
| Local presence | Bold City Tech Hub brand searches |
| Service pages | Rank for each service by name |
| Blog | Long-form content for tech topics |

---

## Metadata Strategy

Every page has unique, keyword-rich metadata set via Next.js `generateMetadata()`.

### Root Layout Defaults

```ts
// app/layout.tsx
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL!),
  title: {
    default: 'Bold City Tech Hub — Your One-Stop Digital Solutions Hub',
    template: '%s | Bold City Tech Hub',
  },
  description: 'Professional digital services including website development, graphic design, AI solutions, digital subscriptions, and more. Order online and track your project in real time.',
  keywords: ['digital services', 'website development', 'graphic design', 'AI solutions', 'tech hub'],
  authors: [{ name: 'Bold City Tech Hub' }],
  creator: 'Bold City Tech Hub',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: 'Bold City Tech Hub',
    images: [{ url: '/og/default.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    creator: '@boldcitytechhub',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};
```

### Per-Page Metadata

```ts
// app/(marketing)/services/[slug]/page.tsx
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = await getServiceBySlug(params.slug);
  return {
    title: service.metaTitle || service.name,
    description: service.metaDescription || service.shortDescription,
    openGraph: {
      title: service.name,
      description: service.shortDescription,
      images: service.thumbnailUrl ? [{ url: service.thumbnailUrl }] : [],
    },
  };
}
```

---

## Page-Level SEO Requirements

| Page | Title Format | Description Focus |
|------|-------------|------------------|
| Home | `Bold City Tech Hub — [tagline]` | Overview of all services |
| Services | `Digital Services — Bold City Tech Hub` | Browse marketplace |
| Service Detail | `[Service Name] — Bold City Tech Hub` | Service-specific |
| Portfolio | `Our Work — Bold City Tech Hub` | Showcase |
| Blog | `Blog — Bold City Tech Hub` | Tech articles |
| Blog Post | `[Post Title] — Blog` | Article-specific |
| Pricing | `Pricing — Bold City Tech Hub` | Plans and prices |
| About | `About Us — Bold City Tech Hub` | Company story |
| Contact | `Contact — Bold City Tech Hub` | Get in touch |
| FAQ | `FAQ — Bold City Tech Hub` | Common questions |

---

## Structured Data (JSON-LD)

### Organization (Homepage)

```ts
const schema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Bold City Tech Hub",
  "url": "https://boldcitytechhub.com",
  "logo": "https://boldcitytechhub.com/logo.png",
  "description": "Your One-Stop Digital Solutions Hub",
  "contactPoint": {
    "@type": "ContactPoint",
    "contactType": "customer service",
    "availableLanguage": "English"
  }
};
```

### Service Page

```ts
const schema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "name": service.name,
  "description": service.description,
  "provider": { "@type": "Organization", "name": "Bold City Tech Hub" },
  "offers": {
    "@type": "Offer",
    "price": service.price,
    "priceCurrency": "GHS"
  }
};
```

### FAQ Page

```ts
const schema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": faqs.map(faq => ({
    "@type": "Question",
    "name": faq.question,
    "acceptedAnswer": { "@type": "Answer", "text": faq.answer }
  }))
};
```

### Blog Post

```ts
const schema = {
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": post.title,
  "datePublished": post.publishedAt,
  "author": { "@type": "Person", "name": post.author.name },
  "image": post.coverImageUrl,
};
```

---

## Sitemap

```ts
// app/sitemap.ts
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const services = await prisma.service.findMany({ where: { isActive: true } });
  const posts = await prisma.blogPost.findMany({ where: { isPublished: true } });

  const staticPages = [
    '/', '/services', '/portfolio', '/pricing', '/about', '/blog', '/contact', '/faq',
  ].map(url => ({ url: `${BASE_URL}${url}`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 }));

  const servicePages = services.map(s => ({
    url: `${BASE_URL}/services/${s.slug}`,
    lastModified: s.updatedAt,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  const blogPages = posts.map(p => ({
    url: `${BASE_URL}/blog/${p.slug}`,
    lastModified: p.updatedAt,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...staticPages, ...servicePages, ...blogPages];
}
```

---

## robots.txt

```ts
// app/robots.ts
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/dashboard/', '/admin/', '/api/', '/auth/'],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
```

---

## OG Images

Static OG images in `/public/og/`:
- `default.png` — 1200×630, brand gradient with logo
- Generate dynamic OG images for service + blog pages using `@vercel/og`

---

## SEO Checklist (Pre-Launch)

- [ ] All pages have unique `<title>` and `<meta description>`
- [ ] H1 on every page (one only)
- [ ] Images have descriptive `alt` text
- [ ] Internal links use descriptive anchor text
- [ ] Sitemap.xml generated and accessible
- [ ] robots.txt blocks /dashboard and /admin
- [ ] Structured data on home, services, blog, FAQ
- [ ] OG images for all key pages
- [ ] Google Search Console connected
- [ ] No broken internal links
- [ ] Core Web Vitals: LCP < 2.5s, CLS < 0.1
