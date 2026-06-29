'use server';

import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

type ActionResult<T = undefined> =
  | { success: true; data?: T }
  | { success: false; error: string };

const ServiceSchema = z.object({
  categoryId: z.string().uuid('Please select a category'),
  name: z.string().min(3).max(120),
  slug: z.string().min(3).max(120).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens'),
  shortDescription: z.string().min(10).max(300),
  description: z.string().min(20),
  price: z.coerce.number().positive('Price must be positive'),
  discountPrice: z.coerce.number().positive().optional().nullable(),
  deliveryDays: z.coerce.number().int().min(1).max(365),
  thumbnailUrl: z.string().url().optional().nullable(),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  requiresFiles: z.boolean().default(false),
  metaTitle: z.string().max(70).optional().nullable(),
  metaDescription: z.string().max(160).optional().nullable(),
});

export async function createService(input: unknown): Promise<ActionResult<{ serviceId: string }>> {
  await requireRole('ADMIN');

  const parsed = ServiceSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const existing = await prisma.service.findUnique({ where: { slug: parsed.data.slug } });
  if (existing) return { success: false, error: 'A service with this slug already exists.' };

  const service = await prisma.service.create({ data: parsed.data });

  revalidatePath('/admin/services');
  revalidatePath('/services');
  redirect(`/admin/services/${service.id}/edit`);
}

export async function updateService(serviceId: string, input: unknown): Promise<ActionResult> {
  await requireRole('ADMIN');

  const parsed = ServiceSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  await prisma.service.update({ where: { id: serviceId }, data: parsed.data });

  revalidatePath('/admin/services');
  revalidatePath(`/services/${parsed.data.slug}`);
  return { success: true };
}

export async function toggleServiceActive(serviceId: string): Promise<ActionResult> {
  await requireRole('ADMIN');
  const service = await prisma.service.findUnique({ where: { id: serviceId }, select: { isActive: true } });
  if (!service) return { success: false, error: 'Service not found.' };
  await prisma.service.update({ where: { id: serviceId }, data: { isActive: !service.isActive } });
  revalidatePath('/admin/services');
  return { success: true };
}

export async function toggleServiceFeatured(serviceId: string): Promise<ActionResult> {
  await requireRole('ADMIN');
  const service = await prisma.service.findUnique({ where: { id: serviceId }, select: { isFeatured: true } });
  if (!service) return { success: false, error: 'Service not found.' };
  await prisma.service.update({ where: { id: serviceId }, data: { isFeatured: !service.isFeatured } });
  revalidatePath('/admin/services');
  return { success: true };
}

export async function deleteService(serviceId: string): Promise<ActionResult> {
  await requireRole('ADMIN');
  const orders = await prisma.orderItem.count({ where: { serviceId } });
  if (orders > 0) {
    await prisma.service.update({ where: { id: serviceId }, data: { isActive: false } });
  } else {
    await prisma.service.delete({ where: { id: serviceId } });
  }
  revalidatePath('/admin/services');
  return { success: true };
}
