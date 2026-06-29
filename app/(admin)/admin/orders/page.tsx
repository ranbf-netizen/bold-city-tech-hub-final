import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { OrderStatusBadge } from '@/components/dashboard/OrderStatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ArrowRight, Search } from 'lucide-react';
import type { Metadata } from 'next';
import type { OrderStatus } from '@/types/prisma';

export const metadata: Metadata = { title: 'Orders — Admin' };

const STATUS_TABS: { label: string; value: string }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Confirmed', value: 'CONFIRMED' },
  { label: 'Processing', value: 'PROCESSING' },
  { label: 'Waiting', value: 'WAITING_FOR_CLIENT' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

interface PageProps { searchParams: Promise<{ status?: string; q?: string }> }

export default async function AdminOrdersPage({ searchParams }: PageProps) {
  await requireRole('ADMIN');
  const { status, q } = await searchParams;
  const activeStatus = STATUS_TABS.find((t) => t.value === status?.toUpperCase())?.value ?? 'ALL';

  const orders = await prisma.order.findMany({
    where: {
      ...(activeStatus !== 'ALL' ? { status: activeStatus as OrderStatus } : {}),
      ...(q ? {
        OR: [
          { orderNumber: { contains: q, mode: 'insensitive' } },
          { user: { email: { contains: q, mode: 'insensitive' } } },
          { user: { profile: { firstName: { contains: q, mode: 'insensitive' } } } },
        ],
      } : {}),
    },
    include: {
      user: { include: { profile: { select: { firstName: true, lastName: true } } } },
      items: { take: 1, include: { service: { select: { name: true } } } },
      payment: { select: { status: true } },
      _count: { select: { items: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  const counts = await prisma.order.groupBy({ by: ['status'], _count: { id: true } });
  const countMap = Object.fromEntries(counts.map((c: typeof counts[0]) => [c.status, c._count.id]));
  const total = counts.reduce((s: number, c: typeof counts[0]) => s + c._count.id, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Orders</h1>
          <p className="text-slate-400 text-sm mt-0.5">{total} total orders</p>
        </div>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 flex-wrap">
        {STATUS_TABS.map((tab) => {
          const count = tab.value === 'ALL' ? total : (countMap[tab.value] ?? 0);
          return (
            <Link
              key={tab.value}
              href={tab.value === 'ALL' ? '/admin/orders' : `/admin/orders?status=${tab.value}`}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                activeStatus === tab.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white border border-slate-700'
              }`}
            >
              {tab.label}
              {count > 0 && (
                <span className={`text-[11px] px-1.5 py-0.5 rounded-full font-semibold ${
                  activeStatus === tab.value ? 'bg-white/20 text-white' : 'bg-slate-700 text-slate-300'
                }`}>{count}</span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Table */}
      <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                {['Order', 'Customer', 'Service', 'Status', 'Payment', 'Amount', 'Date', ''].map((h) => (
                  <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {orders.length === 0 ? (
                <tr><td colSpan={8} className="px-5 py-12 text-center text-slate-500">No orders found</td></tr>
              ) : (
                orders.map((order: typeof orders[0]) => (
                  <tr key={order.id} className="hover:bg-slate-700/30 transition-colors group">
                    <td className="px-5 py-3.5 font-mono text-xs text-blue-400 whitespace-nowrap">{order.orderNumber}</td>
                    <td className="px-5 py-3.5">
                      <div>
                        <p className="text-slate-200 font-medium text-sm">
                          {order.user.profile
                            ? `${order.user.profile.firstName} ${order.user.profile.lastName}`
                            : '—'}
                        </p>
                        <p className="text-xs text-slate-500 truncate max-w-[160px]">{order.user.email}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-400 max-w-[160px]">
                      <p className="truncate text-sm">{order.items[0]?.service.name ?? '—'}</p>
                      {order._count.items > 1 && (
                        <p className="text-xs text-slate-600">+{order._count.items - 1} more</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5"><OrderStatusBadge status={order.status} size="sm" /></td>
                    <td className="px-5 py-3.5">
                      <span className={`text-xs font-semibold capitalize ${
                        order.payment?.status === 'paid' ? 'text-green-400' : 'text-orange-400'
                      }`}>{order.payment?.status ?? 'pending'}</span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-200 font-semibold whitespace-nowrap">
                      {formatCurrency(Number(order.totalAmount))}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 text-xs whitespace-nowrap">{formatDate(order.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap"
                      >
                        Manage <ArrowRight size={11} />
                      </Link>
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
