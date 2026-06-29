'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2, ChevronDown } from 'lucide-react';
import { updateOrderStatus } from '@/lib/actions/orders';
import type { OrderStatus } from '@/types/prisma';

const STATUSES: { value: OrderStatus; label: string }[] = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'WAITING_FOR_CLIENT', label: 'Waiting for client' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'REFUNDED', label: 'Refunded' },
];

interface OrderStatusUpdaterProps {
  orderId: string;
  currentStatus: OrderStatus;
  currentNotes?: string | null;
}

export function OrderStatusUpdater({ orderId, currentStatus, currentNotes }: OrderStatusUpdaterProps) {
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus>(currentStatus);
  const [adminNotes, setAdminNotes] = useState(currentNotes ?? '');
  const [isPending, setIsPending] = useState(false);

  async function handleUpdate() {
    if (status === currentStatus && adminNotes === (currentNotes ?? '')) return;
    setIsPending(true);
    try {
      const result = await updateOrderStatus({ orderId, status, adminNotes: adminNotes || undefined });
      if (result.success) {
        toast.success('Order updated successfully.');
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
          Order status
        </label>
        <div className="relative">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as OrderStatus)}
            className="w-full appearance-none px-4 py-2.5 pr-10 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
          Admin notes <span className="text-slate-600 font-normal normal-case">(visible to customer)</span>
        </label>
        <textarea
          value={adminNotes}
          onChange={(e) => setAdminNotes(e.target.value)}
          rows={3}
          placeholder="Add notes for the customer…"
          className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm placeholder-slate-600 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <button
        onClick={handleUpdate}
        disabled={isPending}
        className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2"
      >
        {isPending ? <Loader2 size={14} className="animate-spin" /> : null}
        Save changes
      </button>
    </div>
  );
}
