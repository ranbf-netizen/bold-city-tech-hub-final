import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { formatDate, cn } from '@/lib/utils';
import { MessageSquare, ChevronRight } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Support — Admin' };

const statusColors = {
  OPEN: 'bg-green-600/20 text-green-400',
  IN_PROGRESS: 'bg-blue-600/20 text-blue-400',
  RESOLVED: 'bg-slate-700 text-slate-400',
  CLOSED: 'bg-slate-700 text-slate-500',
};
const priorityColors = {
  urgent: 'text-red-400', high: 'text-orange-400', normal: 'text-slate-400', low: 'text-slate-500',
};

interface PageProps { searchParams: Promise<{ status?: string }> }

export default async function AdminSupportPage({ searchParams }: PageProps) {
  await requireRole('ADMIN');
  const { status } = await searchParams;

  const tickets = await prisma.supportTicket.findMany({
    where: status ? { status: status as any } : {},
    include: {
      user: { include: { profile: { select: { firstName: true, lastName: true } } } },
      _count: { select: { messages: true } },
      messages: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
    orderBy: [{ status: 'asc' }, { updatedAt: 'desc' }],
  });

  const counts = await prisma.supportTicket.groupBy({ by: ['status'], _count: { id: true } });
  const countMap = Object.fromEntries(counts.map((c: typeof counts[0]) => [c.status, c._count.id]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Support tickets</h1>
        <p className="text-slate-400 text-sm mt-0.5">{tickets.length} tickets shown</p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {[
          { label: 'All', value: '' },
          { label: 'Open', value: 'OPEN' },
          { label: 'In progress', value: 'IN_PROGRESS' },
          { label: 'Resolved', value: 'RESOLVED' },
          { label: 'Closed', value: 'CLOSED' },
        ].map((f) => (
          <Link
            key={f.value}
            href={f.value ? `/admin/support?status=${f.value}` : '/admin/support'}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
              (status ?? '') === f.value ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700 border border-slate-700'
            }`}
          >
            {f.label}
            {f.value && countMap[f.value] ? <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-slate-700 text-slate-300">{countMap[f.value]}</span> : null}
          </Link>
        ))}
      </div>

      <div className="space-y-3">
        {tickets.length === 0 ? (
          <div className="bg-slate-800 rounded-2xl border border-slate-700 py-16 text-center">
            <MessageSquare size={36} className="mx-auto text-slate-600 mb-3" />
            <p className="text-slate-500">No tickets found</p>
          </div>
        ) : tickets.map((ticket: typeof tickets[0]) => (
          <Link
            key={ticket.id}
            href={`/admin/support/${ticket.id}`}
            className="group flex items-center justify-between bg-slate-800 rounded-2xl border border-slate-700 hover:border-blue-700 hover:bg-slate-700/50 p-5 transition-all"
          >
            <div className="flex items-start gap-4 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-purple-600/20 flex items-center justify-center flex-shrink-0">
                <MessageSquare size={16} className="text-purple-400" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-white truncate">{ticket.subject}</p>
                  <span className={cn('text-[11px] font-semibold px-2 py-0.5 rounded-full', statusColors[ticket.status as keyof typeof statusColors])}>
                    {ticket.status.replace('_', ' ')}
                  </span>
                  <span className={cn('text-xs capitalize', priorityColors[ticket.priority as keyof typeof priorityColors] ?? 'text-slate-400')}>
                    {ticket.priority}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {ticket.user.profile
                    ? `${ticket.user.profile.firstName} ${ticket.user.profile.lastName}`
                    : ticket.user.email}{' '}
                  · {ticket._count.messages} message{ticket._count.messages !== 1 ? 's' : ''} · Updated {formatDate(ticket.updatedAt)}
                </p>
                {ticket.messages[0] && (
                  <p className="text-xs text-slate-600 mt-1 truncate max-w-lg">{ticket.messages[0].message}</p>
                )}
              </div>
            </div>
            <ChevronRight size={16} className="text-slate-600 group-hover:text-slate-400 flex-shrink-0 transition-colors" />
          </Link>
        ))}
      </div>
    </div>
  );
}
