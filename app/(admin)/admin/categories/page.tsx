import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { CategoriesClient } from '@/components/admin/CategoriesClient';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Categories — Admin' };

export default async function AdminCategoriesPage() {
  await requireRole('ADMIN');
  const categories = await prisma.category.findMany({
    include: { _count: { select: { services: true } } },
    orderBy: { sortOrder: 'asc' },
  });
  return <CategoriesClient categories={categories} />;
}
