import { notFound } from 'next/navigation';
import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { OrderStatusBadge } from '@/components/dashboard/OrderStatusBadge';
import { OrderStatusUpdater } from '@/components/admin/OrderStatusUpdater';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ArrowLeft, User, FileText, Download } from 'lucide-react';
import type { Metadata } from 'next';

interface PageProps { params: Promise<{ id: string }> }
export const metadata: Metadata = { title: 'Order Detail — Admin' };

export default async function AdminOrderDetailPage({ params }: PageProps) {
  await requireRole('ADMIN');
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: { include: { profile: true } },
      items: { include: { service: { select: { name: true, slug: true, price: true } } } },
      files: { orderBy: { createdAt: 'asc' } },
      payment: true,
      coupon: { select: { code: true } },
    },
  });

  if (!order) notFound();

  const customerFiles = order.files.filter((f: typeof order.files[0]) => f.uploadedBy === 'customer');
  const deliveryFiles = order.files.filter((f: typeof order.files[0]) => f.uploadedBy === 'admin');

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center gap-4">
        <Link href="/admin/orders" className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors">
          <ArrowLeft size={14} /> Orders
        </Link>
        <span className="text-slate-700">/</span>
        <span className="font-mono text-sm text-blue-400">{order.orderNumber}</span>
      </div>

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white">Order {order.orderNumber}</h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="text-slate-400 text-sm mt-1">Placed {formatDate(order.createdAt)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: order details */}
        <div className="lg:col-span-2 space-y-5">
          {/* Items */}
          <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-700">
              <h2 className="text-sm font-semibold text-white">Items</h2>
            </div>
            <div className="divide-y divide-slate-700/50">
              {order.items.map((item: typeof order.items[0]) => (
                <div key={item.id} className="flex items-center gap-4 px-5 py-4">
                  <div className="flex-1">
                    <p className="text-slate-200 font-medium">{item.service.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Qty: {item.quantity} × {formatCurrency(Number(item.price))}</p>
                  </div>
                  <p className="text-slate-200 font-semibold">{formatCurrency(Number(item.price) * item.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="px-5 py-4 bg-slate-900/50 border-t border-slate-700 flex justify-between">
              {order.coupon && <span className="text-xs text-slate-400">Coupon: {order.coupon.code} (−{formatCurrency(Number(order.discount))})</span>}
              <div className="ml-auto flex items-center gap-3">
                <span className="text-slate-400 text-sm">Total</span>
                <span className="text-white font-bold text-lg">{formatCurrency(Number(order.totalAmount))}</span>
              </div>
            </div>
          </div>

          {/* Customer info */}
          <div className="bg-slate-800 rounded-2xl border border-slate-700 p-5">
            <h2 className="text-sm font-semibold text-white mb-4">Customer</h2>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600/20 flex items-center justify-center flex-shrink-0">
                <User size={18} className="text-blue-400" />
              </div>
              <div>
                <p className="text-slate-200 font-medium">
                  {order.user.profile
                    ? `${order.user.profile.firstName} ${order.user.profile.lastName}`
                    : 'Unknown'}
                </p>
                <p className="text-sm text-slate-400">{order.user.email}</p>
              </div>
              <Link
                href={`/admin/customers/${order.user.id}`}
                className="ml-auto text-xs text-blue-400 hover:underline"
              >
                View profile →
              </Link>
            </div>
            {order.notes && (
              <div className="mt-4 p-3 rounded-xl bg-slate-900/50 border border-slate-700">
                <p className="text-xs text-slate-400 font-medium mb-1">Customer notes</p>
                <p className="text-sm text-slate-300">{order.notes}</p>
              </div>
            )}
          </div>

          {/* Files */}
          <div className="bg-slate-800 rounded-2xl border border-slate-700">
            <div className="px-5 py-4 border-b border-slate-700">
              <h2 className="text-sm font-semibold text-white">Files</h2>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">From customer</p>
                {customerFiles.length === 0 ? (
                  <p className="text-sm text-slate-600">No files uploaded</p>
                ) : customerFiles.map((f: typeof order.files[0]) => (
                  <a key={f.id} href={f.url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 p-2.5 rounded-lg hover:bg-slate-700 transition-colors">
                    <FileText size={14} className="text-slate-400" />
                    <span className="text-sm text-slate-300 flex-1 truncate">{f.name}</span>
                    <Download size={12} className="text-slate-500" />
                  </a>
                ))}
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Delivered files</p>
                {deliveryFiles.length === 0 ? (
                  <p className="text-sm text-slate-600">No delivery files yet</p>
                ) : deliveryFiles.map((f: typeof order.files[0]) => (
                  <a key={f.id} href={f.url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 p-2.5 rounded-lg hover:bg-slate-700 transition-colors">
                    <FileText size={14} className="text-green-400" />
                    <span className="text-sm text-green-300 flex-1 truncate">{f.name}</span>
                    <Download size={12} className="text-green-500" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: actions */}
        <div className="space-y-5">
          {/* Status updater */}
          <div className="bg-slate-800 rounded-2xl border border-slate-700 p-5">
            <h2 className="text-sm font-semibold text-white mb-4">Update order</h2>
            <OrderStatusUpdater
              orderId={order.id}
              currentStatus={order.status}
              currentNotes={order.adminNotes}
            />
          </div>

          {/* Payment */}
          <div className="bg-slate-800 rounded-2xl border border-slate-700 p-5">
            <h2 className="text-sm font-semibold text-white mb-4">Payment</h2>
            <div className="space-y-2 text-sm">
              {[
                { label: 'Status', value: order.payment?.status ?? 'pending',
                  className: order.payment?.status === 'paid' ? 'text-green-400' : 'text-orange-400' },
                { label: 'Method', value: order.payment?.method ?? 'manual', className: 'text-slate-300' },
                { label: 'Amount', value: formatCurrency(Number(order.totalAmount)), className: 'text-white font-bold' },
                ...(order.payment?.transactionRef ? [{ label: 'Ref', value: order.payment.transactionRef, className: 'text-slate-400 font-mono text-xs' }] : []),
              ].map((row) => (
                <div key={row.label} className="flex justify-between">
                  <span className="text-slate-500">{row.label}</span>
                  <span className={`capitalize ${row.className}`}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
