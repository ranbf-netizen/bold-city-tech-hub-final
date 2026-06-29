import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { RoleManager } from '@/components/admin/RoleManager';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Roles — Admin' };

export default async function AdminRolesPage() {
  await requireRole('SUPER_ADMIN');

  const users = await prisma.user.findMany({
    include: { profile: { select: { firstName: true, lastName: true } } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Role management</h1>
        <p className="text-slate-400 text-sm mt-0.5">Manage user access levels — Super Admin only</p>
      </div>
      <RoleManager users={users} />
    </div>
  );
}
