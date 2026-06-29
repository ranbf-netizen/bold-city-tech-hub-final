'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { CreateOrderSchema, UpdateOrderStatusSchema } from '@/lib/validations/order';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { CreateOrderInput } from '@/lib/validations/order';

type ActionResult<T = undefined> =
  | { success: true; data?: T }
  | { success: false; error: string };

// ─── Create Order ────────────────────────────────────────────────
export async function createOrder(input: CreateOrderInput): Promise<ActionResult<{ orderId: string }>> {
  const user = await requireAuth();

  const parsed = CreateOrderSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const { serviceId, quantity, notes, couponCode } = parsed.data;

  // Verify service exists and is active
  const service = await prisma.service.findFirst({
    where: { id: serviceId, isActive: true },
  });
  if (!service) return { success: false, error: 'Service not found or unavailable.' };

  // Handle coupon
  let couponId: string | undefined;
  let discount = 0;

  if (couponCode) {
    const coupon = await prisma.coupon.findFirst({
      where: {
        code: couponCode.toUpperCase(),
        isActive: true,
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: new Date() } },
        ],
        usageLimit: null, // simplified: no per-user usage limit check without raw SQL
      },
    }).catch(() => null);

    if (coupon) {
      couponId = coupon.id;
      const itemTotal = Number(service.price) * quantity;
      if (coupon.discountType === 'percentage') {
        discount = (itemTotal * Number(coupon.discountValue)) / 100;
      } else {
        discount = Math.min(Number(coupon.discountValue), itemTotal);
      }
    }
  }

  const itemPrice = Number(service.price);
  const totalAmount = Math.max(0, itemPrice * quantity - discount);

  // Generate order number
  const orderCount = await prisma.order.count();
  const orderNumber = `BCT-${String(orderCount + 1).padStart(4, '0')}`;

  const order = await prisma.order.create({
    data: {
      userId: user.id,
      orderNumber,
      totalAmount,
      couponId,
      discount: discount > 0 ? discount : undefined,
      notes,
      items: {
        create: {
          serviceId,
          quantity,
          price: itemPrice,
          notes,
        },
      },
      payment: {
        create: {
          amount: totalAmount,
          method: 'manual',
          status: 'pending',
        },
      },
    },
  });

  // Increment coupon usage
  if (couponId) {
    await prisma.coupon.update({
      where: { id: couponId },
      data: { usedCount: { increment: 1 } },
    });
  }

  // Create notification for customer
  await prisma.notification.create({
    data: {
      userId: user.id,
      type: 'ORDER_UPDATE',
      title: 'Order received',
      message: `Your order ${orderNumber} has been received and is pending confirmation.`,
      link: `/dashboard/orders/${order.id}`,
    },
  });

  // Log activity
  await prisma.activityLog.create({
    data: {
      userId: user.id,
      action: 'created_order',
      entity: 'order',
      entityId: order.id,
      metadata: { orderNumber, totalAmount },
    },
  });

  revalidatePath('/dashboard/orders');
  revalidatePath('/dashboard');

  return { success: true, data: { orderId: order.id } };
}

// ─── Cancel Order ────────────────────────────────────────────────
export async function cancelOrder(orderId: string): Promise<ActionResult> {
  const user = await requireAuth();

  const order = await prisma.order.findFirst({
    where: { id: orderId, userId: user.id },
  });

  if (!order) return { success: false, error: 'Order not found.' };
  if (!['PENDING', 'CONFIRMED'].includes(order.status)) {
    return { success: false, error: 'This order cannot be cancelled at this stage.' };
  }

  await prisma.order.update({
    where: { id: orderId },
    data: { status: 'CANCELLED' },
  });

  await prisma.notification.create({
    data: {
      userId: user.id,
      type: 'ORDER_UPDATE',
      title: 'Order cancelled',
      message: `Your order ${order.orderNumber} has been cancelled.`,
      link: `/dashboard/orders/${order.id}`,
    },
  });

  revalidatePath(`/dashboard/orders/${orderId}`);
  revalidatePath('/dashboard/orders');

  return { success: true };
}

// ─── Upload Order File (save URL after Supabase Storage upload) ──
export async function saveOrderFile(
  orderId: string,
  fileName: string,
  fileUrl: string
): Promise<ActionResult> {
  const user = await requireAuth();

  const order = await prisma.order.findFirst({
    where: { id: orderId, userId: user.id },
  });
  if (!order) return { success: false, error: 'Order not found.' };

  await prisma.orderFile.create({
    data: {
      orderId,
      name: fileName,
      url: fileUrl,
      uploadedBy: 'customer',
    },
  });

  revalidatePath(`/dashboard/orders/${orderId}`);
  return { success: true };
}

// ─── Admin: Update Order Status ──────────────────────────────────
export async function updateOrderStatus(
  input: { orderId: string; status: string; adminNotes?: string }
): Promise<ActionResult> {
  const user = await requireAuth();
  if (!['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    return { success: false, error: 'Forbidden.' };
  }

  const parsed = UpdateOrderStatusSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const order = await prisma.order.findUnique({
    where: { id: parsed.data.orderId },
    select: { orderNumber: true, userId: true },
  });
  if (!order) return { success: false, error: 'Order not found.' };

  await prisma.order.update({
    where: { id: parsed.data.orderId },
    data: {
      status: parsed.data.status as any,
      adminNotes: parsed.data.adminNotes,
    },
  });

  // Notify customer
  const statusMessages: Record<string, string> = {
    CONFIRMED: `Your order ${order.orderNumber} has been confirmed. Work is starting soon.`,
    PROCESSING: `We're now working on your order ${order.orderNumber}.`,
    WAITING_FOR_CLIENT: `Action needed on order ${order.orderNumber}. Please check your order for details.`,
    COMPLETED: `Your order ${order.orderNumber} is complete! Log in to download your files.`,
    CANCELLED: `Your order ${order.orderNumber} has been cancelled.`,
    REFUNDED: `Your refund for order ${order.orderNumber} has been processed.`,
  };

  if (statusMessages[parsed.data.status]) {
    await prisma.notification.create({
      data: {
        userId: order.userId,
        type: 'ORDER_UPDATE',
        title: `Order ${parsed.data.status.toLowerCase().replace('_', ' ')}`,
        message: statusMessages[parsed.data.status],
        link: `/dashboard/orders/${parsed.data.orderId}`,
      },
    });
  }

  await prisma.activityLog.create({
    data: {
      userId: user.id,
      action: 'updated_order_status',
      entity: 'order',
      entityId: parsed.data.orderId,
      metadata: { status: parsed.data.status },
    },
  });

  revalidatePath(`/admin/orders/${parsed.data.orderId}`);
  revalidatePath('/admin/orders');

  return { success: true };
}
