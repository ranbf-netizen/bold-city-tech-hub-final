import { prisma } from '@/lib/prisma';
import { ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Portfolio — Bold City Tech Hub',
  description: 'Browse our portfolio of completed projects — websites, designs, and digital solutions.',
};

export const revalidate = 3600;

export default async function PortfolioPage() {
  const [items, categories] = await Promise.all([
    prisma.portfolio.findMany({
      include: { category: { select: { name: true } } },
      orderBy: [{ isFeatured: 'desc' }, { sortOrder: 'asc' }],
    }),
    prisma.category.findMany({ where: { isActive: true }, select: { id: true, name: true, slug: true }, orderBy: { sortOrder: 'asc' } }),
  ]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
      {/* Hero */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-3">Our work</p>
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white tracking-tight">Portfolio</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-3 max-w-xl mx-auto">
            Real projects. Real results. Here&apos;s a selection of the work we&apos;ve delivered for clients.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {items.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-5xl mb-4">🎨</p>
            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-2">Portfolio coming soon</h3>
            <p className="text-slate-500 dark:text-slate-400">We&apos;re adding our recent work. Check back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item: typeof items[0]) => (
              <div
                key={item.id}
                className="group bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden hover:shadow-xl hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-300"
              >
                {/* Image */}
                <div className="relative h-52 overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {item.isFeatured && (
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wider">
                      Featured
                    </span>
                  )}
                  {item.projectUrl && (
                    <a
                      href={item.projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 dark:bg-slate-900/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-blue-50 dark:hover:bg-blue-950"
                    >
                      <ExternalLink size={14} className="text-blue-600 dark:text-blue-400" />
                    </a>
                  )}
                </div>

                {/* Content */}
                <div className="p-5">
                  {item.category && (
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-medium mb-1.5">{item.category.name}</p>
                  )}
                  <h3 className="font-bold text-slate-900 dark:text-white">{item.title}</h3>
                  {item.description && (
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed line-clamp-2">{item.description}</p>
                  )}
                  {item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {item.tags.map((tag: string) => (
                        <span key={tag} className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 text-[11px] font-medium">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CTA */}
        <div className="mt-16 text-center">
          <div className="inline-flex flex-col sm:flex-row items-center gap-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8">
            <div className="text-left">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Ready to start your project?</h3>
              <p className="text-slate-500 dark:text-slate-400 mt-1">Browse our services and place your order online.</p>
            </div>
            <a
              href="/services"
              className="flex-shrink-0 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition-colors"
            >
              Browse services
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
