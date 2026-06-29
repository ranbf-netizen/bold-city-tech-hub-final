import Link from 'next/link';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { WishlistCard } from '@/components/dashboard/WishlistCard';
import { Heart } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Wishlist' };

export default async function WishlistPage() {
  const user = await requireAuth();

  const wishlistItems = await prisma.wishlist.findMany({
    where: { userId: user.id },
    include: {
      service: {
        include: { category: { select: { name: true } } },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Wishlist</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Services you&apos;ve saved for later
        </p>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 py-16 text-center">
          <Heart size={40} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <p className="text-slate-500 dark:text-slate-400 font-medium">No saved services</p>
          <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">
            Browse our services and tap the heart icon to save them here.
          </p>
          <Link
            href="/services"
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
          >
            Browse services
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {wishlistItems.map((item: typeof wishlistItems[0]) => (
            <WishlistCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
