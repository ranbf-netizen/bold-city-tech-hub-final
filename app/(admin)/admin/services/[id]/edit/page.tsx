import { notFound } from 'next/navigation';
import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ServiceForm } from '@/components/admin/ServiceForm';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';

interface PageProps { params: Promise<{ id: string }> }
export const metadata: Metadata = { title: 'Edit Service — Admin' };

export default async function EditServicePage({ params }: PageProps) {
  await requireRole('ADMIN');
  const { id } = await params;

  const [service, categories] = await Promise.all([
    prisma.service.findUnique({ where: { id } }),
    prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' }, select: { id: true, name: true } }),
  ]);

  if (!service) notFound();

  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/admin/services" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors">
        <ArrowLeft size={14} /> Services
      </Link>
      <div>
        <h1 className="text-2xl font-bold text-white">Edit service</h1>
        <p className="text-slate-400 text-sm mt-1 font-mono">{service.slug}</p>
      </div>
      <ServiceForm
        categories={categories}
        serviceId={service.id}
        defaultValues={{
          categoryId: service.categoryId,
          name: service.name,
          slug: service.slug,
          shortDescription: service.shortDescription,
          description: service.description,
          price: Number(service.price),
          discountPrice: service.discountPrice ? Number(service.discountPrice) : undefined,
          deliveryDays: service.deliveryDays,
          thumbnailUrl: service.thumbnailUrl ?? undefined,
          isActive: service.isActive,
          isFeatured: service.isFeatured,
          requiresFiles: service.requiresFiles,
          metaTitle: service.metaTitle ?? undefined,
          metaDescription: service.metaDescription ?? undefined,
        }}
      />
    </div>
  );
}
