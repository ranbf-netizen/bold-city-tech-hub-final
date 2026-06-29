'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2, ShoppingBag, Tag } from 'lucide-react';
import { createOrder } from '@/lib/actions/orders';
import { formatCurrency } from '@/lib/utils';

interface OrderFormProps {
  service: {
    id: string;
    name: string;
    price: number;
    discountPrice: number | null;
    deliveryDays: number;
    requiresFiles: boolean;
  };
  isLoggedIn: boolean;
}

export function OrderForm({ service, isLoggedIn }: OrderFormProps) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [isPending, setIsPending] = useState(false);

  const unitPrice = service.discountPrice ?? service.price;
  const total = unitPrice * quantity;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isLoggedIn) {
      router.push(`/login?redirectTo=/services/${service.id}`);
      return;
    }
    setIsPending(true);
    try {
      const result = await createOrder({
        serviceId: service.id,
        quantity,
        notes: notes || undefined,
        couponCode: couponCode || undefined,
      });
      if (result.success && result.data) {
        toast.success('Order placed successfully!');
        router.push(`/dashboard/orders/${result.data.orderId}`);
      } else if (!result.success) {
        toast.error(result.error);
      }
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4 sticky top-20">
      {/* Price */}
      <div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {formatCurrency(unitPrice)}
          </span>
          {service.discountPrice && (
            <span className="text-slate-400 line-through text-sm">{formatCurrency(service.price)}</span>
          )}
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Estimated delivery: {service.deliveryDays} day{service.deliveryDays !== 1 ? 's' : ''}
        </p>
      </div>

      <div className="border-t border-slate-100 dark:border-slate-700 pt-4 space-y-3">
        {/* Quantity */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Quantity
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors font-bold"
            >−</button>
            <span className="w-10 text-center font-bold text-slate-900 dark:text-white">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity(Math.min(100, quantity + 1))}
              className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors font-bold"
            >+</button>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Requirements / notes
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={service.requiresFiles ? 'Describe your requirements. You can upload files after ordering.' : 'Any special requirements?'}
            rows={3}
            maxLength={1000}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm placeholder-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
          />
        </div>

        {/* Coupon */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Coupon code
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Tag size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="SAVE20"
                className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm font-mono placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Order summary */}
      <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-3 flex items-center justify-between">
        <span className="text-sm text-slate-500 dark:text-slate-400">Total</span>
        <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(total)}</span>
      </div>

      {/* CTA */}
      <button
        type="submit"
        disabled={isPending}
        className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm transition-all hover:shadow-lg hover:shadow-blue-600/25 flex items-center justify-center gap-2"
      >
        {isPending ? <Loader2 size={16} className="animate-spin" /> : <ShoppingBag size={16} />}
        {isLoggedIn ? 'Place order' : 'Sign in to order'}
      </button>

      {!isLoggedIn && (
        <p className="text-center text-xs text-slate-400">
          <a href="/register" className="text-blue-500 hover:underline">Create a free account</a> to get started
        </p>
      )}

      {service.requiresFiles && (
        <p className="text-center text-xs text-slate-400">
          📎 You can upload files after placing your order
        </p>
      )}
    </form>
  );
}
