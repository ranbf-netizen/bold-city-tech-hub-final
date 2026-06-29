'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

type ActionResult = { success: true } | { success: false; error: string };

export async function markNotificationRead(notificationId: string): Promise<ActionResult> {
  const user = await requireAuth();

  await prisma.notification.updateMany({
    where: { id: notificationId, userId: user.id },
    data: { isRead: true },
  });

  revalidatePath('/dashboard/notifications');
  return { success: true };
}

export async function markAllNotificationsRead(): Promise<ActionResult> {
  const user = await requireAuth();

  await prisma.notification.updateMany({
    where: { userId: user.id, isRead: false },
    data: { isRead: true },
  });

  revalidatePath('/dashboard/notifications');
  return { success: true };
}
