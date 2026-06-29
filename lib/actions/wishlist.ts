'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

type ActionResult = { success: true; wishlisted: boolean } | { success: false; error: string };

export async function toggleWishlist(serviceId: string): Promise<ActionResult> {
  const user = await requireAuth();

  const existing = await prisma.wishlist.findUnique({
    where: { userId_serviceId: { userId: user.id, serviceId } },
  });

  if (existing) {
    await prisma.wishlist.delete({
      where: { userId_serviceId: { userId: user.id, serviceId } },
    });
    revalidatePath('/dashboard/wishlist');
    return { success: true, wishlisted: false };
  } else {
    await prisma.wishlist.create({
      data: { userId: user.id, serviceId },
    });
    revalidatePath('/dashboard/wishlist');
    return { success: true, wishlisted: true };
  }
}

export async function removeFromWishlist(serviceId: string): Promise<{ success: boolean }> {
  const user = await requireAuth();

  await prisma.wishlist.deleteMany({
    where: { userId: user.id, serviceId },
  });

  revalidatePath('/dashboard/wishlist');
  return { success: true };
}
