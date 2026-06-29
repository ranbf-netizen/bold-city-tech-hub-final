import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ServiceToggle } from '@/components/admin/ServiceToggle';
import { formatCurrency } from '@/lib/utils';
import { Plus, Pencil, Star } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Services — Admin' };

export default async function AdminServicesPage() {
  await requireRole('ADMIN');

  const services = await prisma.service.findMany({
    include: { category: { select: { name: true } }, _count: { select: { orderItems: true, reviews: true } } },
    orderBy: [{ category: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Services</h1>
          <p className="text-slate-400 text-sm mt-0.5">{services.length} services</p>
        </div>
        <Link
          href="/admin/services/new"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
        >
          <Plus size={15} /> New service
        </Link>
      </div>

      <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700">
              {['Service', 'Category', 'Price', 'Orders', 'Featured', 'Active', ''].map((h) => (
                <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            {services.map((service: typeof services[0]) => (
              <tr key={service.id} className="hover:bg-slate-700/20 transition-colors group">
                <td className="px-5 py-3.5">
                  <p className="font-medium text-slate-200">{service.name}</p>
                  <p className="text-xs text-slate-600 mt-0.5 font-mono">{service.slug}</p>
                </td>
                <td className="px-5 py-3.5 text-slate-400">{service.category.name}</td>
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-slate-200">{formatCurrency(Number(service.price))}</p>
                  {service.discountPrice && (
                    <p className="text-xs text-green-400">{formatCurrency(Number(service.discountPrice))}</p>
                  )}
                </td>
                <td className="px-5 py-3.5 text-slate-400">{service._count.orderItems}</td>
                <td className="px-5 py-3.5">
                  <ServiceToggle
                    serviceId={service.id}
                    field="featured"
                    value={service.isFeatured}
                    icon={<Star size={12} />}
                  />
                </td>
                <td className="px-5 py-3.5">
                  <ServiceToggle
                    serviceId={service.id}
                    field="active"
                    value={service.isActive}
                  />
                </td>
                <td className="px-5 py-3.5">
                  <Link
                    href={`/admin/services/${service.id}/edit`}
                    className="flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Pencil size={11} /> Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
