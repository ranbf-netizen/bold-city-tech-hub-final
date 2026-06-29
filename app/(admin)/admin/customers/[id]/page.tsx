import { notFound } from 'next/navigation';
import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { OrderStatusBadge } from '@/components/dashboard/OrderStatusBadge';
import { formatCurrency, formatDate, getInitials } from '@/lib/utils';
import { ArrowLeft, Mail, Phone, MapPin, Calendar, ShoppingBag } from 'lucide-react';
import type { Metadata } from 'next';

interface PageProps { params: Promise<{ id: string }> }
export const metadata: Metadata = { title: 'Customer Detail — Admin' };

export default async function AdminCustomerDetailPage({ params }: PageProps) {
  await requireRole('ADMIN');
  const { id } = await params;

  const customer = await prisma.user.findUnique({
    where: { id },
    include: {
      profile: true,
      orders: {
        include: { items: { take: 1, include: { service: { select: { name: true } } } } },
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
      _count: { select: { orders: true, reviews: true, tickets: true } },
    },
  });

  if (!customer) notFound();

  const totalSpent = await prisma.payment.aggregate({
    _sum: { amount: true },
    where: { order: { userId: id }, status: 'paid' },
  });

  return (
    <div className="space-y-6 max-w-4xl">
      <Link href="/admin/customers" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors">
        <ArrowLeft size={14} /> Customers
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile card */}
        <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6 flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white text-2xl font-extrabold mb-3">
            {customer.profile ? getInitials(customer.profile.firstName, customer.profile.lastName) : '?'}
          </div>
          <h2 className="font-bold text-white text-lg">
            {customer.profile ? `${customer.profile.firstName} ${customer.profile.lastName}` : 'Unknown'}
          </h2>
          <p className="text-slate-400 text-sm mt-0.5">{customer.email}</p>

          <div className="w-full mt-5 space-y-2.5 text-left text-sm">
            {[
  { icon: Mail, label: customer.email },
  { icon: Phone, label: customer.profile?.phone ?? '—' },
  { icon: MapPin, label: customer.profile?.city ? `${customer.profile.city}, ${customer.profile.country ?? ''}` : '—' },
  { icon: Calendar, label: `Joined ${formatDate(customer.createdAt)}` },
].map(({ icon: Icon, label }, i) => (
  <div key={i} className="flex items-center gap-2.5 text-slate-400">
    <Icon size={13} className="flex-shrink-0 text-slate-600" />
    <span className="truncate">{label}</span>
  </div>
))}
          </div>
        </div>

        {/* Stats + orders */}
        <div className="lg:col-span-2 space-y-5">
          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Total orders', value: customer._count.orders },
              { label: 'Total spent', value: formatCurrency(Number(totalSpent._sum.amount ?? 0)) },
              { label: 'Reviews', value: customer._count.reviews },
            ].map((stat) => (
              <div key={stat.label} className="bg-slate-800 rounded-xl border border-slate-700 p-4 text-center">
                <p className="text-xl font-bold text-white">{stat.value}</p>
                <p className="text-xs text-slate-500 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Orders */}
          <div className="bg-slate-800 rounded-2xl border border-slate-700">
            <div className="px-5 py-4 border-b border-slate-700">
              <h2 className="text-sm font-semibold text-white">Recent orders</h2>
            </div>
            <div className="divide-y divide-slate-700/50">
              {customer.orders.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <ShoppingBag size={28} className="mx-auto text-slate-600 mb-2" />
                  <p className="text-slate-500 text-sm">No orders yet</p>
                </div>
              ) : customer.orders.map((order: typeof customer.orders[0]) => (
                <Link
                  key={order.id}
                  href={`/admin/orders/${order.id}`}
                  className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-700/30 transition-colors"
                >
                  <div>
                    <p className="font-mono text-xs text-blue-400">{order.orderNumber}</p>
                    <p className="text-sm text-slate-300 mt-0.5">{order.items[0]?.service.name ?? '—'}</p>
                    <p className="text-xs text-slate-500">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <OrderStatusBadge status={order.status} size="sm" />
                    <span className="text-slate-200 font-semibold text-sm">{formatCurrency(Number(order.totalAmount))}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
