import { prisma } from '@/lib/prisma';
import { FAQAccordion } from '@/components/marketing/FAQAccordion';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FAQ — Bold City Tech Hub',
  description: 'Frequently asked questions about Bold City Tech Hub services, ordering, and payments.',
};

export const revalidate = 3600;

export default async function FAQPage() {
  const faqs = await prisma.fAQ.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  });

  // Group by category
  type FAQItem = typeof faqs[0];
  const grouped: Record<string, FAQItem[]> = {};
  for (const faq of faqs) {
    const key = faq.category ?? 'General';
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(faq);
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-3">FAQ</p>
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">Frequently asked questions</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Can&apos;t find what you need? <Link href="/contact" className="text-blue-600 dark:text-blue-400 hover:underline">Contact us</Link>.</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        {Object.entries(grouped).map(([category, categoryFaqs]) => (
          <div key={category}>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-3">
              {category}
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
            </h2>
            <FAQAccordion faqs={categoryFaqs} />
          </div>
        ))}

        {faqs.length === 0 && (
          <div className="text-center py-16">
            <p className="text-slate-500 dark:text-slate-400">No FAQs yet. <Link href="/contact" className="text-blue-600 hover:underline">Ask us directly</Link>.</p>
          </div>
        )}

        {/* Still need help */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 text-center">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Still have questions?</h3>
          <p className="text-slate-500 dark:text-slate-400 mb-5 text-sm">Our team is ready to help. Get in touch and we&apos;ll respond within 24 hours.</p>
          <Link href="/contact" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors">
            Contact us
          </Link>
        </div>
      </div>
    </div>
  );
}
