import { Suspense } from 'react';
import { prisma } from '@/lib/prisma';
import { ServiceCard } from '@/components/marketing/ServiceCard';
import { ServicesFilter } from '@/components/marketing/ServicesFilter';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Services — Bold City Tech Hub',
  description: 'Browse 21+ professional digital services. Website development, graphic design, AI solutions, subscriptions, and more. Order online and track in real time.',
};

interface PageProps {
  searchParams: Promise<{ q?: string; category?: string; sort?: string }>;
}

export default async function ServicesPage({ searchParams }: PageProps) {
  const { q, category, sort } = await searchParams;

  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
    select: { id: true, name: true, slug: true },
  });

  // Build where clause
  const where = {
    isActive: true,
    ...(category ? { category: { slug: category } } : {}),
    ...(q ? {
      OR: [
        { name: { contains: q, mode: 'insensitive' as const } },
        { shortDescription: { contains: q, mode: 'insensitive' as const } },
        { description: { contains: q, mode: 'insensitive' as const } },
        { category: { name: { contains: q, mode: 'insensitive' as const } } },
      ],
    } : {}),
  };

  // Build order
  const orderBy =
    sort === 'price_asc' ? { price: 'asc' as const }
    : sort === 'price_desc' ? { price: 'desc' as const }
    : sort === 'popular' ? { orderItems: { _count: 'desc' as const } }
    : { sortOrder: 'asc' as const };

  const services = await prisma.service.findMany({
    where,
    orderBy,
    include: {
      category: { select: { name: true, slug: true } },
      _count: { select: { reviews: true, orderItems: true } },
    },
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-2">Marketplace</p>
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">Digital services</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Browse, order, and track — all online.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Suspense>
          <ServicesFilter categories={categories} totalCount={services.length} />
        </Suspense>

        <div className="mt-6">
          {services.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-4xl mb-4">🔍</p>
              <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-2">No services found</h3>
              <p className="text-slate-500 dark:text-slate-400">Try a different search term or category.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {services.map((service: typeof services[0]) => (
                <ServiceCard
                  key={service.id}
                  service={{
                    ...service,
                    price: Number(service.price),
                    discountPrice: service.discountPrice ? Number(service.discountPrice) : null,
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
