import Link from 'next/link';
import { Clock, Star, ArrowRight } from 'lucide-react';
import { formatCurrency, cn } from '@/lib/utils';

interface ServiceCardProps {
  service: {
    id: string;
    name: string;
    slug: string;
    shortDescription: string;
    price: number | string;
    discountPrice?: number | string | null;
    thumbnailUrl: string | null;
    deliveryDays: number;
    isFeatured: boolean;
    category: { name: string; slug: string };
    _count?: { reviews: number };
    avgRating?: number;
  };
  variant?: 'grid' | 'list';
}

export function ServiceCard({ service, variant = 'grid' }: ServiceCardProps) {
  const price = Number(service.price);
  const discountPrice = service.discountPrice ? Number(service.discountPrice) : null;
  const savings = discountPrice ? Math.round(((price - discountPrice) / price) * 100) : 0;

  if (variant === 'list') {
    return (
      <Link
        href={`/services/${service.slug}`}
        className="group flex items-center gap-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-md p-4 transition-all duration-200"
      >
        {/* Thumbnail */}
        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950 flex items-center justify-center flex-shrink-0 overflow-hidden">
          {service.thumbnailUrl
            ? <img src={service.thumbnailUrl} alt={service.name} className="w-full h-full object-cover" />
            : <span className="text-2xl">🛍️</span>}
        </div>
        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">{service.category.name}</p>
          <h3 className="font-semibold text-slate-900 dark:text-white mt-0.5 truncate">{service.name}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">{service.shortDescription}</p>
          <div className="flex items-center gap-3 mt-1">
            <span className="flex items-center gap-1 text-xs text-slate-400"><Clock size={11} />{service.deliveryDays}d delivery</span>
            {service._count && service._count.reviews > 0 && (
              <span className="flex items-center gap-1 text-xs text-slate-400"><Star size={11} className="fill-yellow-400 stroke-yellow-400" />{service._count.reviews}</span>
            )}
          </div>
        </div>
        {/* Price */}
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
        <ArrowRight size={16} className="text-slate-300 group-hover:text-blue-500 transition-colors flex-shrink-0" />
      </Link>
    );
  }

  return (
    <Link
      href={`/services/${service.slug}`}
      className="group flex flex-col bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-lg hover:shadow-blue-600/5 transition-all duration-200 overflow-hidden"
    >
      {/* Thumbnail */}
      <div className="relative h-40 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950 overflow-hidden">
        {service.thumbnailUrl
          ? <img src={service.thumbnailUrl} alt={service.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          : <div className="w-full h-full flex items-center justify-center"><span className="text-5xl">🛍️</span></div>}
        {service.isFeatured && (
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wider">Featured</span>
        )}
        {savings > 0 && (
          <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-green-500 text-white text-[10px] font-bold">−{savings}%</span>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4">
        <p className="text-xs text-blue-600 dark:text-blue-400 font-medium mb-1">{service.category.name}</p>
        <h3 className="font-semibold text-slate-900 dark:text-white leading-tight line-clamp-1">{service.name}</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed line-clamp-2 flex-1">
          {service.shortDescription}
        </p>

        <div className="flex items-center gap-3 mt-3 mb-3">
          <span className="flex items-center gap-1 text-xs text-slate-400"><Clock size={11} />{service.deliveryDays} day{service.deliveryDays !== 1 ? 's' : ''}</span>
          {service._count && service._count.reviews > 0 && (
            <span className="flex items-center gap-1 text-xs text-slate-400">
              <Star size={11} className="fill-yellow-400 stroke-yellow-400" />
              {service._count.reviews} review{service._count.reviews !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
          <div>
            {discountPrice ? (
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(discountPrice)}</span>
                <span className="text-xs text-slate-400 line-through">{formatCurrency(price)}</span>
              </div>
            ) : (
              <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(price)}</span>
            )}
          </div>
          <span className="flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 group-hover:gap-2 transition-all">
            Order <ArrowRight size={12} />
          </span>
        </div>
      </div>
    </Link>
  );
}
