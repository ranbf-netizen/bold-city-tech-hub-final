import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ServiceForm } from '@/components/admin/ServiceForm';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'New Service — Admin' };

export default async function NewServicePage() {
  await requireRole('ADMIN');
  const categories = await prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' }, select: { id: true, name: true } });

  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/admin/services" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors">
        <ArrowLeft size={14} /> Services
      </Link>
      <div>
        <h1 className="text-2xl font-bold text-white">New service</h1>
        <p className="text-slate-400 text-sm mt-1">Add a new service to the marketplace</p>
      </div>
      <ServiceForm categories={categories} />
    </div>
  );
}
