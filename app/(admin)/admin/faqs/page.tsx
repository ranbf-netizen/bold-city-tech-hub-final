import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AdminFAQsClient } from '@/components/admin/AdminFAQsClient';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'FAQs — Admin' };
export default async function AdminFAQsPage() {
  await requireRole('ADMIN');
  const faqs = await prisma.fAQ.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }] });
  return <AdminFAQsClient faqs={faqs} />;
}
