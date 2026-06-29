'use client';

import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { Heart, ArrowRight, Loader2 } from 'lucide-react';
import { removeFromWishlist } from '@/lib/actions/wishlist';
import { formatCurrency } from '@/lib/utils';
import { useRouter } from 'next/navigation';

interface WishlistCardProps {
  item: {
    id: string;
    service: {
      id: string;
      name: string;
      slug: string;
      shortDescription: string;
      price: number | string;
      discountPrice?: number | string | null;
      thumbnailUrl: string | null;
      category: { name: string };
    };
  };
}

export function WishlistCard({ item }: WishlistCardProps) {
  const router = useRouter();
  const [removing, setRemoving] = useState(false);
  const { service } = item;

  async function handleRemove(e: React.MouseEvent) {
    e.preventDefault();
    setRemoving(true);
    try {
      await removeFromWishlist(service.id);
      toast.success('Removed from wishlist');
      router.refresh();
    } finally {
      setRemoving(false);
    }
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-md transition-all duration-200 overflow-hidden group">
      {/* Thumbnail */}
      <div className="h-36 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950 relative overflow-hidden">
        {service.thumbnailUrl ? (
          <img src={service.thumbnailUrl} alt={service.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-4xl">🛍️</span>
          </div>
        )}
        {/* Remove button */}
        <button
          onClick={handleRemove}
          disabled={removing}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 dark:bg-slate-800/90 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
          aria-label="Remove from wishlist"
        >
          {removing ? (
            <Loader2 size={14} className="animate-spin text-slate-400" />
          ) : (
            <Heart size={14} className="fill-red-500 stroke-red-500" />
          )}
        </button>
      </div>

      {/* Content */}
      <div className="p-4">
        <p className="text-xs text-blue-600 dark:text-blue-400 font-medium mb-1">
          {service.category.name}
        </p>
        <h3 className="font-semibold text-slate-900 dark:text-white leading-tight">{service.name}</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed line-clamp-2">
          {service.shortDescription}
        </p>

        <div className="flex items-center justify-between mt-4">
          <div>
            {service.discountPrice ? (
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 dark:text-white">
                  {formatCurrency(Number(service.discountPrice))}
                </span>
                <span className="text-xs text-slate-400 line-through">
                  {formatCurrency(Number(service.price))}
                </span>
              </div>
            ) : (
              <span className="font-bold text-slate-900 dark:text-white">
                {formatCurrency(Number(service.price))}
              </span>
            )}
          </div>
          <Link
            href={`/services/${service.slug}`}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
          >
            Order <ArrowRight size={11} />
          </Link>
        </div>
      </div>
    </div>
  );
}
