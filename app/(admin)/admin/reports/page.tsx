import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { StatCard } from '@/components/dashboard/StatCard';
import { RevenueChart } from '@/components/admin/RevenueChart';
import { OrdersStatusChart } from '@/components/admin/OrdersStatusChart';
import { formatCurrency } from '@/lib/utils';
import { DollarSign, ShoppingBag, Users, TrendingUp } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Reports — Admin' };

export default async function AdminReportsPage() {
  await requireRole('ADMIN');

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const [
    totalRevenue, revenueThisMonth, revenueLastMonth,
    totalOrders, ordersThisMonth,
    totalCustomers, customersThisMonth,
    ordersByStatus, topServices, monthlyData,
  ] = await Promise.all([
    prisma.payment.aggregate({ _sum: { amount: true }, where: { status: 'paid' } }),
    prisma.payment.aggregate({ _sum: { amount: true }, where: { status: 'paid', paidAt: { gte: startOfMonth } } }),
    prisma.payment.aggregate({ _sum: { amount: true }, where: { status: 'paid', paidAt: { gte: startOfLastMonth, lt: startOfMonth } } }),
    prisma.order.count(),
    prisma.order.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.user.count({ where: { role: 'CUSTOMER', createdAt: { gte: startOfMonth } } }),
    prisma.order.groupBy({ by: ['status'], _count: { id: true } }),
    prisma.orderItem.groupBy({
      by: ['serviceId'],
      _count: { id: true },
      _sum: { price: true },
      orderBy: { _sum: { price: 'desc' } },
      take: 5,
    }),
    prisma.$queryRaw<{ month: string; revenue: number; orders: bigint }[]>`
      SELECT TO_CHAR(DATE_TRUNC('month', created_at), 'Mon') AS month,
        COALESCE(SUM(total_amount), 0)::float AS revenue, COUNT(*) AS orders
      FROM orders WHERE created_at >= NOW() - INTERVAL '6 months'
      GROUP BY DATE_TRUNC('month', created_at), TO_CHAR(DATE_TRUNC('month', created_at), 'Mon')
      ORDER BY DATE_TRUNC('month', created_at)
    `.catch(() => []),
  ]);

  const serviceIds = topServices.map((s: typeof topServices[0]) => s.serviceId);
  const serviceNames = await prisma.service.findMany({
    where: { id: { in: serviceIds } },
    select: { id: true, name: true },
  });
  const nameMap = Object.fromEntries(serviceNames.map((s: typeof serviceNames[0]) => [s.id, s.name]));

  const revThisMonth = Number(revenueThisMonth._sum.amount ?? 0);
  const revLastMonth = Number(revenueLastMonth._sum.amount ?? 0);
  const revChange = revLastMonth > 0 ? Math.round(((revThisMonth - revLastMonth) / revLastMonth) * 100) : 0;

  const statusChartData = ordersByStatus.map((g: typeof ordersByStatus[0]) => ({
    name: g.status.replace('_', ' '),
    value: g._count.id,
  }));

  const chartData = (monthlyData as { month: string; revenue: number; orders: bigint }[]).map((d) => ({
    month: d.month, revenue: Number(d.revenue), orders: Number(d.orders),
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Reports</h1>
        <p className="text-slate-400 text-sm mt-0.5">Business analytics and performance overview</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total revenue" value={formatCurrency(Number(totalRevenue._sum.amount ?? 0))} icon={DollarSign} color="green"
          trend={revChange !== 0 ? { value: Math.abs(revChange), direction: revChange >= 0 ? 'up' : 'down' } : undefined} />
        <StatCard title="This month" value={formatCurrency(revThisMonth)} icon={TrendingUp} color="cyan" />
        <StatCard title="Total orders" value={totalOrders} icon={ShoppingBag} color="blue"
          trend={{ value: ordersThisMonth, direction: 'up', label: 'this month' }} />
        <StatCard title="Customers" value={totalCustomers} icon={Users} color="purple"
          trend={{ value: customersThisMonth, direction: 'up', label: 'this month' }} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-800 rounded-2xl border border-slate-700 p-5">
          <h2 className="text-sm font-semibold text-white mb-5">Revenue & orders (6 months)</h2>
          <RevenueChart data={chartData} />
        </div>
        <div className="bg-slate-800 rounded-2xl border border-slate-700 p-5">
          <h2 className="text-sm font-semibold text-white mb-5">Orders by status</h2>
          <OrdersStatusChart data={statusChartData} />
        </div>
      </div>

      {/* Top services */}
      <div className="bg-slate-800 rounded-2xl border border-slate-700">
        <div className="px-5 py-4 border-b border-slate-700">
          <h2 className="text-sm font-semibold text-white">Top services by revenue</h2>
        </div>
        <div className="divide-y divide-slate-700/50">
          {topServices.map((s: typeof topServices[0], i: number) => (
            <div key={s.serviceId} className="flex items-center gap-4 px-5 py-4">
              <span className="text-slate-600 font-bold w-5 text-sm">{i + 1}</span>
              <div className="flex-1">
                <p className="text-slate-200 font-medium">{nameMap[s.serviceId] ?? 'Unknown'}</p>
                <p className="text-xs text-slate-500">{s._count.id} order{s._count.id !== 1 ? 's' : ''}</p>
              </div>
              <p className="text-slate-200 font-bold">{formatCurrency(Number(s._sum.price ?? 0))}</p>
            </div>
          ))}
          {topServices.length === 0 && (
            <div className="px-5 py-10 text-center text-slate-500">No data yet</div>
          )}
        </div>
      </div>
    </div>
  );
}
