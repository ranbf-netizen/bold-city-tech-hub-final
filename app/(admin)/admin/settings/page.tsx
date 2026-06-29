import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { SettingsForm } from '@/components/admin/SettingsForm';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Settings — Admin' };

export default async function AdminSettingsPage() {
  await requireRole('ADMIN');

  const settings = await prisma.setting.findMany();
  const settingsMap = Object.fromEntries(settings.map((s: typeof settings[0]) => [s.key, s.value]));

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-slate-400 text-sm mt-0.5">Site-wide configuration</p>
      </div>
      <SettingsForm defaultValues={settingsMap} />
    </div>
  );
}
