import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { StatCard } from '@/components/dashboard/StatCard';
import { OrderStatusBadge } from '@/components/dashboard/OrderStatusBadge';
import { RevenueChart } from '@/components/admin/RevenueChart';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  DollarSign, ShoppingBag, Users, Clock, ArrowRight, Plus, Ticket,
} from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Admin Dashboard' };

async function getAdminStats() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const [
    totalRevenue,
    revenueThisMonth,
    revenueLastMonth,
    totalOrders,
    ordersThisMonth,
    pendingOrders,
    totalCustomers,
    customersThisMonth,
    recentOrders,
    monthlyData,
  ] = await Promise.all([
    // Total revenue (all time paid)
    prisma.payment.aggregate({ _sum: { amount: true }, where: { status: 'paid' } }),
    // Revenue this month
    prisma.payment.aggregate({ _sum: { amount: true }, where: { status: 'paid', paidAt: { gte: startOfMonth } } }),
    // Revenue last month
    prisma.payment.aggregate({ _sum: { amount: true }, where: { status: 'paid', paidAt: { gte: startOfLastMonth, lt: startOfMonth } } }),
    // Total orders
    prisma.order.count(),
    // Orders this month
    prisma.order.count({ where: { createdAt: { gte: startOfMonth } } }),
    // Pending orders
    prisma.order.count({ where: { status: 'PENDING' } }),
    // Total customers
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    // New customers this month
    prisma.user.count({ where: { role: 'CUSTOMER', createdAt: { gte: startOfMonth } } }),
    // Recent orders
    prisma.order.findMany({
      take: 8,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { include: { profile: { select: { firstName: true, lastName: true } } } },
        items: { take: 1, include: { service: { select: { name: true } } } },
      },
    }),
    // Monthly revenue for chart (last 6 months)
    prisma.$queryRaw<{ month: string; revenue: number; orders: bigint }[]>`
      SELECT
        TO_CHAR(DATE_TRUNC('month', created_at), 'Mon') AS month,
        COALESCE(SUM(total_amount), 0)::float AS revenue,
        COUNT(*) AS orders
      FROM orders
      WHERE created_at >= NOW() - INTERVAL '6 months'
      GROUP BY DATE_TRUNC('month', created_at), TO_CHAR(DATE_TRUNC('month', created_at), 'Mon')
      ORDER BY DATE_TRUNC('month', created_at)
    `.catch(() => []),
  ]);

  const thisMonthRevenue = Number(revenueThisMonth._sum.amount ?? 0);
  const lastMonthRevenue = Number(revenueLastMonth._sum.amount ?? 0);
  const revenueTrend = lastMonthRevenue > 0
    ? Math.round(((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100)
    : 0;

  return {
    totalRevenue: Number(totalRevenue._sum.amount ?? 0),
    revenueThisMonth: thisMonthRevenue,
    revenueTrend,
    totalOrders,
    ordersThisMonth,
    pendingOrders,
    totalCustomers,
    customersThisMonth,
    recentOrders,
    chartData: (monthlyData as { month: string; revenue: number; orders: bigint }[]).map((d) => ({
      month: d.month,
      revenue: Number(d.revenue),
      orders: Number(d.orders),
    })),
  };
}

export default async function AdminDashboardPage() {
  await requireRole('ADMIN');
  const stats = await getAdminStats();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 mt-0.5 text-sm">Business overview and recent activity</p>
        </div>
        <Link
          href="/admin/services/new"
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
        >
          <Plus size={16} /> New service
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total revenue"
          value={formatCurrency(stats.totalRevenue)}
          icon={DollarSign}
          color="green"
          trend={stats.revenueTrend !== 0 ? {
            value: Math.abs(stats.revenueTrend),
            direction: stats.revenueTrend >= 0 ? 'up' : 'down',
          } : undefined}
        />
        <StatCard
          title="Total orders"
          value={stats.totalOrders}
          icon={ShoppingBag}
          color="blue"
          trend={{ value: stats.ordersThisMonth, direction: 'up', label: 'this month' }}
        />
        <StatCard
          title="Customers"
          value={stats.totalCustomers}
          icon={Users}
          color="purple"
          trend={{ value: stats.customersThisMonth, direction: 'up', label: 'this month' }}
        />
        <StatCard
          title="Pending orders"
          value={stats.pendingOrders}
          icon={Clock}
          color="orange"
        />
      </div>

      {/* Chart + Quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue chart */}
        <div className="lg:col-span-2 bg-slate-800 rounded-2xl border border-slate-700 p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-semibold text-white">Revenue — last 6 months</h2>
            <Link href="/admin/reports" className="text-xs text-blue-400 hover:underline">
              Full report →
            </Link>
          </div>
          <RevenueChart data={stats.chartData} />
        </div>

        {/* Quick actions */}
        <div className="bg-slate-800 rounded-2xl border border-slate-700 p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Quick actions</h2>
          <div className="space-y-2">
            {[
              { label: 'View pending orders', href: '/admin/orders?status=PENDING', icon: Clock, count: stats.pendingOrders },
              { label: 'Manage services', href: '/admin/services', icon: ShoppingBag },
              { label: 'Support tickets', href: '/admin/support', icon: Ticket },
              { label: 'Add blog post', href: '/admin/blog/new', icon: ArrowRight },
              { label: 'View customers', href: '/admin/customers', icon: Users },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-700 transition-colors group"
              >
                <div className="flex items-center gap-2.5">
                  <item.icon size={15} className="text-slate-400" />
                  <span className="text-sm text-slate-300 group-hover:text-white transition-colors">
                    {item.label}
                  </span>
                </div>
                {item.count !== undefined && item.count > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 text-xs font-semibold">
                    {item.count}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-slate-800 rounded-2xl border border-slate-700">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700">
          <h2 className="text-sm font-semibold text-white">Recent orders</h2>
          <Link href="/admin/orders" className="text-xs text-blue-400 hover:underline flex items-center gap-1">
            View all <ArrowRight size={12} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Order</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Customer</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Service</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                <th className="text-right px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Amount</th>
                <th className="text-right px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {stats.recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-slate-500">
                    No orders yet
                  </td>
                </tr>
              ) : (
                stats.recentOrders.map((order: typeof stats.recentOrders[0]) => (
                  <tr key={order.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-3.5">
                      <Link href={`/admin/orders/${order.id}`} className="text-blue-400 hover:underline font-mono text-xs">
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="px-6 py-3.5 text-slate-300">
                      {order.user.profile
                        ? `${order.user.profile.firstName} ${order.user.profile.lastName}`
                        : order.user.email}
                    </td>
                    <td className="px-6 py-3.5 text-slate-400 truncate max-w-[180px]">
                      {order.items[0]?.service.name ?? '—'}
                      {order.items.length > 1 && <span className="text-slate-600"> +{order.items.length - 1}</span>}
                    </td>
                    <td className="px-6 py-3.5">
                      <OrderStatusBadge status={order.status} size="sm" />
                    </td>
                    <td className="px-6 py-3.5 text-right text-slate-200 font-medium">
                      {formatCurrency(Number(order.totalAmount))}
                    </td>
                    <td className="px-6 py-3.5 text-right text-slate-500 text-xs">
                      {formatDate(order.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
