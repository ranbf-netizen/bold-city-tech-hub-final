import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { ServiceCard } from '@/components/marketing/ServiceCard';
import { FAQAccordion } from '@/components/marketing/FAQAccordion';
import { HeroSection } from '@/components/marketing/HeroSection';
import { TestimonialsCarousel } from '@/components/marketing/TestimonialsCarousel';
import { FadeInOnScroll, StaggerContainer, StaggerItem } from '@/components/shared/Motion';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Bold City Tech Hub — Your One-Stop Digital Solutions Hub',
  description: 'Professional digital services including website development, graphic design, AI solutions, and more. Order online and track your project in real time.',
};

export const revalidate = 3600;

const steps = [
  { step: '1', title: 'Browse & choose', description: 'Find the service you need from our marketplace.' },
  { step: '2', title: 'Place your order', description: 'Fill in your requirements and submit in minutes.' },
  { step: '3', title: 'Track progress', description: 'Watch your order move through every stage in real time.' },
  { step: '4', title: 'Download & enjoy', description: 'Receive your completed work and download directly.' },
];

export default async function HomePage() {
  const [featuredServices, testimonials, faqs] = await Promise.all([
    prisma.service.findMany({
      where: { isActive: true, isFeatured: true },
      include: { category: { select: { name: true, slug: true } }, _count: { select: { reviews: true } } },
      orderBy: { sortOrder: 'asc' },
      take: 8,
    }),
    prisma.testimonial.findMany({
      where: { isVisible: true },
      orderBy: { sortOrder: 'asc' },
      take: 4,
    }),
    prisma.fAQ.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }],
      take: 6,
    }),
  ]);

  return (
    <div className="overflow-x-hidden">
      <HeroSection />

      {/* ─── Featured Services ───────────────────── */}
      {featuredServices.length > 0 && (
        <section className="py-20 bg-white dark:bg-slate-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <FadeInOnScroll className="text-center mb-12">
              <p className="text-xs font-semibold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-3">Featured services</p>
              <h2 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">Popular right now</h2>
              <p className="mt-4 text-slate-500 dark:text-slate-400 max-w-xl mx-auto">Our most-ordered services, ready to go.</p>
            </FadeInOnScroll>
            <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {featuredServices.map((service: typeof featuredServices[0]) => (
                <StaggerItem key={service.id}>
                  <ServiceCard service={{ ...service, price: Number(service.price), discountPrice: service.discountPrice ? Number(service.discountPrice) : null }} />
                </StaggerItem>
              ))}
            </StaggerContainer>
            <FadeInOnScroll delay={0.2} className="mt-10 text-center">
              <Link href="/services" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-all hover:shadow-lg hover:shadow-blue-600/25">
                View all services <ArrowRight size={15} />
              </Link>
            </FadeInOnScroll>
          </div>
        </section>
      )}

      {/* ─── How it works ────────────────────────── */}
      <section className="py-20 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-3">Simple process</p>
            <h2 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">From order to delivery in 4 steps</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div key={s.step} className="relative text-center">
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-7 left-[60%] w-full h-px bg-gradient-to-r from-blue-300 to-transparent dark:from-blue-800" />
                )}
                <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center mx-auto mb-4 text-white text-lg font-bold shadow-lg shadow-blue-600/25">{s.step}</div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-2">{s.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Testimonials ─────────────────────────── */}
      {testimonials.length > 0 && (
        <TestimonialsCarousel testimonials={testimonials} />
      )}

      {/* ─── FAQ ─────────────────────────────────── */}
      {faqs.length > 0 && (
        <section className="py-20 bg-slate-50 dark:bg-slate-950">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <p className="text-xs font-semibold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-3">FAQ</p>
              <h2 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">Common questions</h2>
            </div>
            <FAQAccordion faqs={faqs} />
            <div className="mt-6 text-center">
              <Link href="/faq" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">View all FAQs →</Link>
            </div>
          </div>
        </section>
      )}

      {/* ─── CTA Banner ──────────────────────────── */}
      <section className="py-20" style={{ background: 'var(--gradient-hero)' }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-extrabold text-white tracking-tight mb-4">Ready to get started?</h2>
          <p className="text-white/70 mb-8 text-lg">Create a free account and place your first order in minutes.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register" className="px-8 py-3.5 rounded-xl bg-white text-blue-700 font-bold text-sm hover:bg-blue-50 transition-all hover:shadow-xl hover:scale-[1.02]">
              Create free account
            </Link>
            <Link href="/services" className="px-8 py-3.5 rounded-xl border border-white/25 text-white font-semibold text-sm hover:bg-white/10 transition-all">
              Browse services
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
