'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

type ActionResult = { success: true } | { success: false; error: string };

const ReviewSchema = z.object({
  serviceId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
});

export async function createReview(input: {
  serviceId: string;
  rating: number;
  comment?: string;
}): Promise<ActionResult> {
  const user = await requireAuth();

  const parsed = ReviewSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  // Verify customer has a completed order for this service
  const hasOrder = await prisma.orderItem.findFirst({
    where: {
      serviceId: parsed.data.serviceId,
      order: {
        userId: user.id,
        status: 'COMPLETED',
      },
    },
  });

  if (!hasOrder) {
    return { success: false, error: 'You can only review services from completed orders.' };
  }

  // Check for existing review
  const existingReview = await prisma.review.findUnique({
    where: { userId_serviceId: { userId: user.id, serviceId: parsed.data.serviceId } },
  });

  if (existingReview) {
    await prisma.review.update({
      where: { userId_serviceId: { userId: user.id, serviceId: parsed.data.serviceId } },
      data: { rating: parsed.data.rating, comment: parsed.data.comment },
    });
  } else {
    await prisma.review.create({
      data: {
        userId: user.id,
        serviceId: parsed.data.serviceId,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
      },
    });
  }

  revalidatePath(`/services/${parsed.data.serviceId}`);
  return { success: true };
}
