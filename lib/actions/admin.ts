'use server';

import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

type ActionResult<T = undefined> =
  | { success: true; data?: T }
  | { success: false; error: string };

// ─── Categories ──────────────────────────────────────────────────
const CategorySchema = z.object({
  name: z.string().min(2).max(80),
  slug: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/),
  description: z.string().max(300).optional().nullable(),
  iconName: z.string().max(50).optional().nullable(),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

export async function createCategory(input: unknown): Promise<ActionResult> {
  await requireRole('ADMIN');
  const parsed = CategorySchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  const existing = await prisma.category.findUnique({ where: { slug: parsed.data.slug } });
  if (existing) return { success: false, error: 'Category slug already exists.' };
  await prisma.category.create({ data: parsed.data });
  revalidatePath('/admin/categories');
  return { success: true };
}

export async function updateCategory(categoryId: string, input: unknown): Promise<ActionResult> {
  await requireRole('ADMIN');
  const parsed = CategorySchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  await prisma.category.update({ where: { id: categoryId }, data: parsed.data });
  revalidatePath('/admin/categories');
  return { success: true };
}

export async function deleteCategory(categoryId: string): Promise<ActionResult> {
  await requireRole('ADMIN');
  const serviceCount = await prisma.service.count({ where: { categoryId } });
  if (serviceCount > 0) return { success: false, error: `Cannot delete — ${serviceCount} service(s) use this category.` };
  await prisma.category.delete({ where: { id: categoryId } });
  revalidatePath('/admin/categories');
  return { success: true };
}

// ─── Coupons ─────────────────────────────────────────────────────
const CouponSchema = z.object({
  code: z.string().min(3).max(50).toUpperCase(),
  description: z.string().max(200).optional().nullable(),
  discountType: z.enum(['percentage', 'fixed']),
  discountValue: z.coerce.number().positive(),
  minOrderValue: z.coerce.number().positive().optional().nullable(),
  usageLimit: z.coerce.number().int().positive().optional().nullable(),
  isActive: z.boolean().default(true),
  expiresAt: z.string().datetime().optional().nullable(),
});

export async function createCoupon(input: unknown): Promise<ActionResult> {
  await requireRole('ADMIN');
  const parsed = CouponSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  const existing = await prisma.coupon.findUnique({ where: { code: parsed.data.code } });
  if (existing) return { success: false, error: 'Coupon code already exists.' };
  await prisma.coupon.create({
    data: { ...parsed.data, expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null },
  });
  revalidatePath('/admin/coupons');
  return { success: true };
}

export async function toggleCouponActive(couponId: string): Promise<ActionResult> {
  await requireRole('ADMIN');
  const coupon = await prisma.coupon.findUnique({ where: { id: couponId }, select: { isActive: true } });
  if (!coupon) return { success: false, error: 'Coupon not found.' };
  await prisma.coupon.update({ where: { id: couponId }, data: { isActive: !coupon.isActive } });
  revalidatePath('/admin/coupons');
  return { success: true };
}

export async function deleteCoupon(couponId: string): Promise<ActionResult> {
  await requireRole('ADMIN');
  await prisma.coupon.delete({ where: { id: couponId } });
  revalidatePath('/admin/coupons');
  return { success: true };
}

// ─── FAQs ────────────────────────────────────────────────────────
const FAQSchema = z.object({
  question: z.string().min(5).max(300),
  answer: z.string().min(10),
  category: z.string().max(80).optional().nullable(),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

export async function createFAQ(input: unknown): Promise<ActionResult> {
  await requireRole('ADMIN');
  const parsed = FAQSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  await prisma.fAQ.create({ data: parsed.data });
  revalidatePath('/admin/faqs');
  revalidatePath('/faq');
  return { success: true };
}

export async function updateFAQ(faqId: string, input: unknown): Promise<ActionResult> {
  await requireRole('ADMIN');
  const parsed = FAQSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  await prisma.fAQ.update({ where: { id: faqId }, data: parsed.data });
  revalidatePath('/admin/faqs');
  revalidatePath('/faq');
  return { success: true };
}

export async function deleteFAQ(faqId: string): Promise<ActionResult> {
  await requireRole('ADMIN');
  await prisma.fAQ.delete({ where: { id: faqId } });
  revalidatePath('/admin/faqs');
  return { success: true };
}

// ─── Testimonials ─────────────────────────────────────────────────
export async function toggleTestimonialVisibility(id: string): Promise<ActionResult> {
  await requireRole('ADMIN');
  const t = await prisma.testimonial.findUnique({ where: { id }, select: { isVisible: true } });
  if (!t) return { success: false, error: 'Not found.' };
  await prisma.testimonial.update({ where: { id }, data: { isVisible: !t.isVisible } });
  revalidatePath('/admin/testimonials');
  return { success: true };
}

export async function deleteTestimonial(id: string): Promise<ActionResult> {
  await requireRole('ADMIN');
  await prisma.testimonial.delete({ where: { id } });
  revalidatePath('/admin/testimonials');
  return { success: true };
}

// ─── Announcements ────────────────────────────────────────────────
const AnnouncementSchema = z.object({
  title: z.string().min(3).max(150),
  message: z.string().min(5).max(1000),
  type: z.enum(['info', 'warning', 'success']).default('info'),
  isActive: z.boolean().default(true),
  expiresAt: z.string().datetime().optional().nullable(),
});

export async function createAnnouncement(input: unknown): Promise<ActionResult> {
  await requireRole('ADMIN');
  const parsed = AnnouncementSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  await prisma.announcement.create({
    data: { ...parsed.data, expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null },
  });
  revalidatePath('/admin/announcements');
  return { success: true };
}

export async function deleteAnnouncement(id: string): Promise<ActionResult> {
  await requireRole('ADMIN');
  await prisma.announcement.delete({ where: { id } });
  revalidatePath('/admin/announcements');
  return { success: true };
}

// ─── Settings ────────────────────────────────────────────────────
export async function updateSettings(settings: Record<string, string>): Promise<ActionResult> {
  await requireRole('ADMIN');
  for (const [key, value] of Object.entries(settings)) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value, group: 'general' },
    });
  }
  revalidatePath('/admin/settings');
  return { success: true };
}

// ─── Roles ───────────────────────────────────────────────────────
export async function updateUserRole(userId: string, role: string): Promise<ActionResult> {
  const currentUser = await requireRole('SUPER_ADMIN');
  if (userId === currentUser.id) return { success: false, error: 'You cannot change your own role.' };
  const validRoles = ['CUSTOMER', 'ADMIN', 'SUPER_ADMIN'];
  if (!validRoles.includes(role)) return { success: false, error: 'Invalid role.' };
  await prisma.user.update({ where: { id: userId }, data: { role: role as any } });
  await prisma.activityLog.create({
    data: { userId: currentUser.id, action: 'updated_user_role', entity: 'user', entityId: userId, metadata: { role } },
  });
  revalidatePath('/admin/roles');
  return { success: true };
}
