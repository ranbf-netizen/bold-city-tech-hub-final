import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { formatCurrency } from '@/lib/utils';
import { CheckCircle, Clock, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pricing — Bold City Tech Hub',
  description: 'Transparent pricing for all our digital services. No hidden fees.',
};

export const revalidate = 3600;

export default async function PricingPage() {
  const services = await prisma.service.findMany({
    where: { isActive: true },
    include: { category: { select: { name: true, slug: true } } },
    orderBy: [{ category: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
  });

  type ServiceItem = typeof services[0];
  type GroupedCategory = { category: { name: string; slug: string }; services: ServiceItem[] };
  const grouped: Record<string, GroupedCategory> = {};
  for (const s of services) {
    const key = s.category.name;
    if (!grouped[key]) grouped[key] = { category: s.category, services: [] };
    grouped[key].services.push(s);
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-3">Pricing</p>
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white tracking-tight">
            Simple, transparent pricing
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-3 max-w-xl mx-auto">
            No hidden fees. No subscriptions. Pay only for what you order.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {Object.entries(grouped).map(([categoryName, group]) => (
          <div key={categoryName}>
            <div className="flex items-center gap-3 mb-5">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{categoryName}</h2>
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {group.services.map((service: ServiceItem) => {
                const price = Number(service.price);
                const discountPrice = service.discountPrice ? Number(service.discountPrice) : null;
                return (
                  <Link
                    key={service.id}
                    href={`/services/${service.slug}`}
                    className="group flex items-start gap-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-md p-5 transition-all"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-semibold text-slate-900 dark:text-white">{service.name}</h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed line-clamp-2">
                            {service.shortDescription}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          {discountPrice ? (
                            <>
                              <p className="font-bold text-slate-900 dark:text-white">{formatCurrency(discountPrice)}</p>
                              <p className="text-xs text-slate-400 line-through">{formatCurrency(price)}</p>
                            </>
                          ) : (
                            <p className="font-bold text-slate-900 dark:text-white">{formatCurrency(price)}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="flex items-center gap-1 text-[11px] text-slate-400">
                          <Clock size={10} />{service.deliveryDays} day{service.deliveryDays !== 1 ? 's' : ''}
                        </span>
                        <ArrowRight size={11} className="text-slate-300 group-hover:text-blue-500 ml-auto transition-colors" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

        {/* Trust section */}
        <div className="bg-gradient-to-br from-blue-600 to-cyan-600 rounded-2xl p-8 text-white text-center">
          <h2 className="text-2xl font-bold mb-3">Why order with us?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-6">
            {[
              { icon: '💳', title: 'Pay after confirmation', desc: 'We confirm your order before requesting payment' },
              { icon: '📦', title: 'Track in real time', desc: 'Watch your order progress from your dashboard' },
              { icon: '✅', title: 'Satisfaction guaranteed', desc: 'We work until you\'re happy with the result' },
            ].map((item) => (
              <div key={item.title} className="text-center">
                <div className="text-3xl mb-2">{item.icon}</div>
                <p className="font-semibold">{item.title}</p>
                <p className="text-white/70 text-sm mt-1">{item.desc}</p>
              </div>
            ))}
          </div>
          <Link href="/services" className="inline-flex items-center gap-2 mt-8 px-6 py-3 rounded-xl bg-white text-blue-700 font-bold text-sm hover:bg-blue-50 transition-colors">
            Browse all services <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}
