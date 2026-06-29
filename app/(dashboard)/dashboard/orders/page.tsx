import Link from 'next/link';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { OrderStatusBadge } from '@/components/dashboard/OrderStatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ShoppingBag, ArrowRight, Package } from 'lucide-react';
import type { Metadata } from 'next';
import type { OrderStatus } from '@/types/prisma';

export const metadata: Metadata = { title: 'My Orders' };

const STATUS_FILTERS: { label: string; value: OrderStatus | 'ALL' }[] = [
  { label: 'All orders', value: 'ALL' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Processing', value: 'PROCESSING' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

interface PageProps {
  searchParams: Promise<{ status?: string }>;
}

export default async function OrdersPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  const { status } = await searchParams;

  const statusFilter = STATUS_FILTERS.find((f) => f.value === status?.toUpperCase());
  const activeFilter = statusFilter?.value ?? 'ALL';

  const orders = await prisma.order.findMany({
    where: {
      userId: user.id,
      ...(activeFilter !== 'ALL' ? { status: activeFilter as OrderStatus } : {}),
    },
    include: {
      items: {
        include: { service: { select: { name: true, thumbnailUrl: true } } },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My orders</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Track and manage all your service orders
        </p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 flex-wrap">
        {STATUS_FILTERS.map((f) => (
          <Link
            key={f.value}
            href={f.value === 'ALL' ? '/dashboard/orders' : `/dashboard/orders?status=${f.value}`}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              activeFilter === f.value
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700'
            }`}
          >
            {f.label}
          </Link>
        ))}
      </div>

      {/* Orders */}
      {orders.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 py-16 text-center">
          <Package size={40} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <p className="text-slate-500 dark:text-slate-400 font-medium">No orders found</p>
          <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">
            {activeFilter === 'ALL'
              ? "You haven't placed any orders yet."
              : `No ${activeFilter.toLowerCase()} orders.`}
          </p>
          <Link
            href="/services"
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
          >
            Browse services
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order: typeof orders[0]) => (
            <Link
              key={order.id}
              href={`/dashboard/orders/${order.id}`}
              className="group block bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-md transition-all duration-200 p-5"
            >
              <div className="flex items-start justify-between gap-4">
                {/* Left */}
                <div className="flex items-start gap-4 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <ShoppingBag size={18} className="text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {order.orderNumber}
                      </span>
                      <OrderStatusBadge status={order.status} size="sm" />
                    </div>
                    <p className="font-semibold text-slate-900 dark:text-white mt-1 truncate">
                      {order.items[0]?.service.name ?? 'Order'}
                      {order.items.length > 1 && (
                        <span className="text-slate-400 font-normal text-sm">
                          {' '}+{order.items.length - 1} more item{order.items.length > 2 ? 's' : ''}
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                      Placed {formatDate(order.createdAt)}
                    </p>
                  </div>
                </div>

                {/* Right */}
                <div className="flex items-center gap-4 flex-shrink-0">
                  <div className="text-right hidden sm:block">
                    <p className="font-bold text-slate-900 dark:text-white">
                      {formatCurrency(Number(order.totalAmount))}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {order.items.reduce((acc: number, i: typeof order.items[0]) => acc + i.quantity, 0)} item
                      {order.items.reduce((acc: number, i: typeof order.items[0]) => acc + i.quantity, 0) !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <ArrowRight
                    size={16}
                    className="text-slate-300 group-hover:text-blue-500 transition-colors"
                  />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
