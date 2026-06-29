import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { CouponsClient } from '@/components/admin/CouponsClient';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Coupons — Admin' };
export default async function AdminCouponsPage() {
  await requireRole('ADMIN');
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
  return <CouponsClient coupons={coupons} />;
}
