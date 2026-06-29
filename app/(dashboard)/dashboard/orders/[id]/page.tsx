import { notFound } from 'next/navigation';
import Link from 'next/link';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { OrderStatusBadge } from '@/components/dashboard/OrderStatusBadge';
import { OrderTimeline } from '@/components/dashboard/OrderTimeline';
import { CancelOrderButton } from '@/components/dashboard/CancelOrderButton';
import { ReviewForm } from '@/components/dashboard/ReviewForm';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ArrowLeft, Download, FileText, MessageSquare, Tag } from 'lucide-react';
import type { Metadata } from 'next';

interface PageProps { params: Promise<{ id: string }> }

export const metadata: Metadata = { title: 'Order Detail' };

export default async function OrderDetailPage({ params }: PageProps) {
  const user = await requireAuth();
  const { id } = await params;

  const order = await prisma.order.findFirst({
    where: { id, userId: user.id },
    include: {
      items: {
        include: {
          service: {
            select: { id: true, name: true, slug: true, thumbnailUrl: true, deliveryDays: true },
          },
        },
      },
      files: { orderBy: { createdAt: 'asc' } },
      payment: true,
      coupon: { select: { code: true, discountType: true, discountValue: true } },
    },
  });

  if (!order) notFound();

  // Check for existing review on first service
  const firstServiceId = order.items[0]?.service.id;
  const existingReview = firstServiceId
    ? await prisma.review.findUnique({
        where: { userId_serviceId: { userId: user.id, serviceId: firstServiceId } },
      })
    : null;

  const customerFiles = order.files.filter((f: typeof order.files[0]) => f.uploadedBy === 'customer');
  const deliveryFiles = order.files.filter((f: typeof order.files[0]) => f.uploadedBy === 'admin');
  const canCancel = ['PENDING', 'CONFIRMED'].includes(order.status);
  const isCompleted = order.status === 'COMPLETED';

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Back + header */}
      <div>
        <Link
          href="/dashboard/orders"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors mb-4"
        >
          <ArrowLeft size={14} /> Back to orders
        </Link>

        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Order {order.orderNumber}
              </h1>
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              Placed {formatDate(order.createdAt)}
            </p>
          </div>
          {canCancel && <CancelOrderButton orderId={order.id} />}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-5">

          {/* Order items */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-700">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Items ordered</h2>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {order.items.map((item: typeof order.items[0]) => (
                <div key={item.id} className="flex items-center gap-4 px-5 py-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center flex-shrink-0">
                    <FileText size={16} className="text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/services/${item.service.slug}`}
                      className="font-medium text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      {item.service.name}
                    </Link>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Qty: {item.quantity} · Est. delivery: {item.service.deliveryDays} days
                    </p>
                  </div>
                  <p className="font-semibold text-slate-900 dark:text-white flex-shrink-0">
                    {formatCurrency(Number(item.price) * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
            {/* Price summary */}
            <div className="px-5 py-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 space-y-2">
              {order.coupon && (
                <div className="flex justify-between text-sm">
                  <span className="flex items-center gap-1.5 text-slate-500">
                    <Tag size={13} />
                    Coupon ({order.coupon.code})
                  </span>
                  <span className="text-green-600 dark:text-green-400 font-medium">
                    − {formatCurrency(Number(order.discount))}
                  </span>
                </div>
              )}
              <div className="flex justify-between font-bold text-slate-900 dark:text-white">
                <span>Total</span>
                <span>{formatCurrency(Number(order.totalAmount))}</span>
              </div>
            </div>
          </div>

          {/* Admin notes */}
          {order.adminNotes && (
            <div className="bg-blue-50 dark:bg-blue-950 rounded-2xl border border-blue-200 dark:border-blue-800 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2">
                Note from our team
              </p>
              <p className="text-sm text-blue-800 dark:text-blue-200 leading-relaxed">{order.adminNotes}</p>
            </div>
          )}

          {/* Customer uploaded files */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-700">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Your files</h2>
            </div>
            <div className="p-5">
              {customerFiles.length === 0 ? (
                <p className="text-sm text-slate-400">No files uploaded yet.</p>
              ) : (
                <div className="space-y-2">
                  {customerFiles.map((file: typeof customerFiles[0]) => (
                    <div key={file.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                      <FileText size={15} className="text-slate-400 flex-shrink-0" />
                      <span className="text-sm text-slate-700 dark:text-slate-300 flex-1 truncate">{file.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Delivery files */}
          {deliveryFiles.length > 0 && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-green-200 dark:border-green-800">
              <div className="px-5 py-4 border-b border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950 rounded-t-2xl">
                <h2 className="text-sm font-semibold text-green-800 dark:text-green-400">
                  ✅ Delivered files
                </h2>
              </div>
              <div className="p-5 space-y-2">
                {deliveryFiles.map((file: typeof deliveryFiles[0]) => (
                  <a
                    key={file.id}
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={file.name}
                    className="flex items-center gap-3 p-3 rounded-xl bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 hover:bg-green-100 dark:hover:bg-green-900 transition-colors group"
                  >
                    <Download size={15} className="text-green-600 dark:text-green-400 flex-shrink-0" />
                    <span className="text-sm font-medium text-green-800 dark:text-green-300 flex-1 truncate">{file.name}</span>
                    <span className="text-xs text-green-600 dark:text-green-500 group-hover:underline">Download</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Review section */}
          {isCompleted && firstServiceId && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-700">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {existingReview ? 'Your review' : 'Leave a review'}
                </h2>
              </div>
              <div className="p-5">
                <ReviewForm
                  serviceId={firstServiceId}
                  serviceName={order.items[0]?.service.name ?? 'Service'}
                  existingRating={existingReview?.rating}
                  existingComment={existingReview?.comment ?? undefined}
                />
              </div>
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Timeline */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-5">Order progress</h2>
            <OrderTimeline currentStatus={order.status} />
          </div>

          {/* Payment info */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Payment</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Status</span>
                <span className={`font-medium capitalize ${
                  order.payment?.status === 'paid'
                    ? 'text-green-600 dark:text-green-400'
                    : 'text-orange-600 dark:text-orange-400'
                }`}>
                  {order.payment?.status ?? 'Pending'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Method</span>
                <span className="font-medium text-slate-900 dark:text-white capitalize">
                  {order.payment?.method ?? 'Manual'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Amount</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {formatCurrency(Number(order.totalAmount))}
                </span>
              </div>
              {order.payment?.paidAt && (
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Paid on</span>
                  <span className="font-medium text-slate-900 dark:text-white">
                    {formatDate(order.payment.paidAt)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Support CTA */}
          <Link
            href="/dashboard/support"
            className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 transition-colors group"
          >
            <MessageSquare size={18} className="text-blue-600 dark:text-blue-400 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">Need help?</p>
              <p className="text-xs text-slate-400 mt-0.5">Open a support ticket</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
