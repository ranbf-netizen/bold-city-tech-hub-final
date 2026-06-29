import Link from 'next/link';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { OrderStatusBadge } from '@/components/dashboard/OrderStatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { FileText, Download, Receipt } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Invoices' };

export default async function InvoicesPage() {
  const user = await requireAuth();

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: {
      payment: true,
      items: {
        include: { service: { select: { name: true } } },
        take: 1,
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Invoices</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Order history and payment records
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 py-16 text-center">
          <Receipt size={40} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <p className="text-slate-500 font-medium">No invoices yet</p>
          <p className="text-slate-400 text-sm mt-1">Your order invoices will appear here.</p>
          <Link
            href="/services"
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
          >
            Browse services
          </Link>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-12 gap-4 px-5 py-3 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
            <div className="col-span-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Order #</div>
            <div className="col-span-4 text-xs font-semibold uppercase tracking-wider text-slate-500 hidden sm:block">Service</div>
            <div className="col-span-2 text-xs font-semibold uppercase tracking-wider text-slate-500 hidden md:block">Date</div>
            <div className="col-span-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Amount</div>
            <div className="col-span-1 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Status</div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {orders.map((order: typeof orders[0]) => (
              <div key={order.id} className="grid grid-cols-12 gap-4 px-5 py-4 items-center hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                {/* Order number */}
                <div className="col-span-3">
                  <Link
                    href={`/dashboard/orders/${order.id}`}
                    className="font-mono text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium"
                  >
                    {order.orderNumber}
                  </Link>
                </div>

                {/* Service name */}
                <div className="col-span-4 hidden sm:block">
                  <p className="text-sm text-slate-700 dark:text-slate-300 truncate">
                    {order.items[0]?.service.name ?? '—'}
                  </p>
                </div>

                {/* Date */}
                <div className="col-span-2 hidden md:block">
                  <p className="text-xs text-slate-500">{formatDate(order.createdAt)}</p>
                </div>

                {/* Amount */}
                <div className="col-span-2">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {formatCurrency(Number(order.totalAmount))}
                  </p>
                  <p className={`text-[11px] font-medium mt-0.5 capitalize ${
                    order.payment?.status === 'paid'
                      ? 'text-green-600 dark:text-green-400'
                      : 'text-orange-500'
                  }`}>
                    {order.payment?.status ?? 'pending'}
                  </p>
                </div>

                {/* Status */}
                <div className="col-span-1 flex justify-end">
                  <OrderStatusBadge status={order.status} size="sm" />
                </div>
              </div>
            ))}
          </div>

          {/* Summary footer */}
          <div className="px-5 py-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <p className="text-xs text-slate-500">
              {orders.length} order{orders.length !== 1 ? 's' : ''} total
            </p>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              Total spent:{' '}
              {formatCurrency(
                orders
                  .filter((o: typeof orders[0]) => o.payment?.status === 'paid')
                  .reduce((sum: number, o: typeof orders[0]) => sum + Number(o.totalAmount), 0)
              )}
            </p>
          </div>
        </div>
      )}

      <div className="text-center">
        <p className="text-xs text-slate-400">
          Need a detailed invoice?{' '}
          <Link href="/dashboard/support" className="text-blue-500 hover:underline">
            Contact support
          </Link>
        </p>
      </div>
    </div>
  );
}
