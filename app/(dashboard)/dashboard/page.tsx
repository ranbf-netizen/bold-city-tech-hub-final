import Link from 'next/link';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { StatCard } from '@/components/dashboard/StatCard';
import { OrderStatusBadge } from '@/components/dashboard/OrderStatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ShoppingBag, Clock, CheckCircle, CreditCard, ArrowRight, Package } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  const user = await requireAuth();

  // Fetch stats + recent orders in parallel
  const [orders, recentOrders] = await Promise.all([
    prisma.order.groupBy({
      by: ['status'],
      where: { userId: user.id },
      _count: { id: true },
      _sum: { totalAmount: true },
    }),
    prisma.order.findMany({
      where: { userId: user.id },
      include: {
        items: {
          take: 1,
          include: { service: { select: { name: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
  ]);

  // Compute stats
  const totalOrders = orders.reduce((acc: number, g: typeof orders[0]) => acc + g._count.id, 0);
  const pendingOrders = orders.find((g: typeof orders[0]) => g.status === 'PENDING')?._count.id ?? 0;
  const completedOrders = orders.find((g: typeof orders[0]) => g.status === 'COMPLETED')?._count.id ?? 0;
  const totalSpent = orders.reduce((acc: number, g: typeof orders[0]) => acc + Number(g._sum.totalAmount ?? 0), 0);

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Welcome back, {user.profile?.firstName ?? 'there'} 👋
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
          Here&apos;s what&apos;s happening with your orders.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total orders"
          value={totalOrders}
          icon={ShoppingBag}
          color="blue"
        />
        <StatCard
          title="Pending"
          value={pendingOrders}
          icon={Clock}
          color="orange"
        />
        <StatCard
          title="Completed"
          value={completedOrders}
          icon={CheckCircle}
          color="green"
        />
        <StatCard
          title="Total spent"
          value={formatCurrency(totalSpent)}
          icon={CreditCard}
          color="purple"
        />
      </div>

      {/* Recent Orders */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Recent orders</h2>
          <Link
            href="/dashboard/orders"
            className="flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
          >
            View all <ArrowRight size={12} />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Package size={36} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">No orders yet</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              Browse our services and place your first order.
            </p>
            <Link
              href="/services"
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
            >
              Browse services
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {recentOrders.map((order: typeof recentOrders[0]) => (
              <Link
                key={order.id}
                href={`/dashboard/orders/${order.id}`}
                className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center flex-shrink-0">
                    <ShoppingBag size={16} className="text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                      {order.items[0]?.service.name ?? 'Order'}
                      {order.items.length > 1 && (
                        <span className="text-slate-400 font-normal"> +{order.items.length - 1} more</span>
                      )}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {order.orderNumber} · {formatDate(order.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0 ml-3">
                  <OrderStatusBadge status={order.status} size="sm" />
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {formatCurrency(Number(order.totalAmount))}
                  </span>
                  <ArrowRight size={14} className="text-slate-300 group-hover:text-slate-500 dark:group-hover:text-slate-300 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Quick actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Browse services', href: '/services', emoji: '🛍️' },
            { label: 'Track an order', href: '/dashboard/orders', emoji: '📦' },
            { label: 'Open a ticket', href: '/dashboard/support', emoji: '💬' },
            { label: 'Edit profile', href: '/dashboard/profile', emoji: '👤' },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-sm transition-all text-center"
            >
              <span className="text-2xl">{action.emoji}</span>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{action.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
