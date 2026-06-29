import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { timeAgo } from '@/lib/utils';
import { ScrollText } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Activity Logs — Admin' };

export default async function AdminLogsPage() {
  await requireRole('ADMIN');

  const logs = await prisma.activityLog.findMany({
    include: { user: { include: { profile: { select: { firstName: true, lastName: true } } } } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  const actionColors: Record<string, string> = {
    created_order: 'bg-blue-600/20 text-blue-400',
    updated_order_status: 'bg-purple-600/20 text-purple-400',
    cancelled_order: 'bg-red-600/20 text-red-400',
    created_ticket: 'bg-yellow-600/20 text-yellow-400',
    updated_user_role: 'bg-orange-600/20 text-orange-400',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Activity logs</h1>
        <p className="text-slate-400 text-sm mt-0.5">Last 100 actions across the platform</p>
      </div>

      {logs.length === 0 ? (
        <div className="bg-slate-800 rounded-2xl border border-slate-700 py-16 text-center">
          <ScrollText size={36} className="mx-auto text-slate-600 mb-3" />
          <p className="text-slate-500">No activity yet</p>
        </div>
      ) : (
        <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                {['Time', 'User', 'Action', 'Entity', 'Details'].map((h) => (
                  <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {logs.map((log: typeof logs[0]) => (
                <tr key={log.id} className="hover:bg-slate-700/20">
                  <td className="px-5 py-3.5 text-xs text-slate-500 whitespace-nowrap">{timeAgo(log.createdAt)}</td>
                  <td className="px-5 py-3.5 text-sm text-slate-300">
                    {log.user?.profile
                      ? `${log.user.profile.firstName} ${log.user.profile.lastName}`
                      : log.user?.email ?? 'System'}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${actionColors[log.action] ?? 'bg-slate-700 text-slate-400'}`}>
                      {log.action.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500 capitalize">{log.entity ?? '—'}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-600 font-mono max-w-xs truncate">
                    {log.metadata ? JSON.stringify(log.metadata) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
