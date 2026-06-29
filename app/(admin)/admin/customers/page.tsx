import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { formatDate, getInitials } from '@/lib/utils';
import { Users, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Customers — Admin' };

interface PageProps { searchParams: Promise<{ q?: string }> }

export default async function AdminCustomersPage({ searchParams }: PageProps) {
  await requireRole('ADMIN');
  const { q } = await searchParams;

  const customers = await prisma.user.findMany({
    where: {
      role: 'CUSTOMER',
      ...(q ? {
        OR: [
          { email: { contains: q, mode: 'insensitive' } },
          { profile: { firstName: { contains: q, mode: 'insensitive' } } },
          { profile: { lastName: { contains: q, mode: 'insensitive' } } },
        ],
      } : {}),
    },
    include: {
      profile: { select: { firstName: true, lastName: true, avatarUrl: true } },
      _count: { select: { orders: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  const totalCustomers = await prisma.user.count({ where: { role: 'CUSTOMER' } });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Customers</h1>
          <p className="text-slate-400 text-sm mt-0.5">{totalCustomers} registered customers</p>
        </div>
      </div>

      <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700">
              {['Customer', 'Email', 'Orders', 'Joined', ''].map((h) => (
                <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            {customers.length === 0 ? (
              <tr><td colSpan={5} className="px-5 py-12 text-center text-slate-500">No customers found</td></tr>
            ) : customers.map((customer: typeof customers[0]) => (
              <tr key={customer.id} className="hover:bg-slate-700/30 transition-colors group">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center flex-shrink-0 text-xs font-bold text-white">
                      {customer.profile
                        ? getInitials(customer.profile.firstName, customer.profile.lastName)
                        : '?'}
                    </div>
                    <span className="font-medium text-slate-200">
                      {customer.profile
                        ? `${customer.profile.firstName} ${customer.profile.lastName}`
                        : '—'}
                    </span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-slate-400">{customer.email}</td>
                <td className="px-5 py-3.5">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-600/20 text-blue-400 text-xs font-semibold">
                    {customer._count.orders} order{customer._count.orders !== 1 ? 's' : ''}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-slate-500 text-xs">{formatDate(customer.createdAt)}</td>
                <td className="px-5 py-3.5">
                  <Link
                    href={`/admin/customers/${customer.id}`}
                    className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    View <ArrowRight size={11} />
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
