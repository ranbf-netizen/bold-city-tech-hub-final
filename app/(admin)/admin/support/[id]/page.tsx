import { notFound } from 'next/navigation';
import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { TicketThread } from '@/components/dashboard/TicketThread';
import { formatDate, cn } from '@/lib/utils';
import { ArrowLeft, User } from 'lucide-react';
import type { Metadata } from 'next';

interface PageProps { params: Promise<{ id: string }> }
export const metadata: Metadata = { title: 'Ticket — Admin' };

const statusColors: Record<string, string> = {
  OPEN: 'bg-green-600/20 text-green-400 border-green-800',
  IN_PROGRESS: 'bg-blue-600/20 text-blue-400 border-blue-800',
  RESOLVED: 'bg-slate-700 text-slate-400 border-slate-600',
  CLOSED: 'bg-slate-700 text-slate-500 border-slate-600',
};

export default async function AdminTicketDetailPage({ params }: PageProps) {
  const adminUser = await requireRole('ADMIN');
  const { id } = await params;

  const ticket = await prisma.supportTicket.findUnique({
    where: { id },
    include: {
      user: { include: { profile: true } },
      messages: {
        include: {
          sender: { include: { profile: { select: { firstName: true, lastName: true, avatarUrl: true } } } },
        },
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  if (!ticket) notFound();

  return (
    <div className="space-y-5 max-w-3xl">
      <Link href="/admin/support" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors">
        <ArrowLeft size={14} /> Support
      </Link>

      <div className="bg-slate-800 rounded-2xl border border-slate-700 p-5">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h1 className="font-bold text-white text-lg">{ticket.subject}</h1>
            <p className="text-xs text-slate-500 mt-1">
              Opened {formatDate(ticket.createdAt)} · Priority: <span className="capitalize">{ticket.priority}</span>
            </p>
          </div>
          <span className={cn('px-3 py-1 rounded-full text-xs font-semibold border', statusColors[ticket.status] ?? 'bg-slate-700 text-slate-400 border-slate-600')}>
            {ticket.status.replace('_', ' ')}
          </span>
        </div>

        {/* Customer info */}
        <div className="mt-4 pt-4 border-t border-slate-700 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-600/20 flex items-center justify-center">
            <User size={14} className="text-blue-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-200">
              {ticket.user.profile
                ? `${ticket.user.profile.firstName} ${ticket.user.profile.lastName}`
                : ticket.user.email}
            </p>
            <p className="text-xs text-slate-500">{ticket.user.email}</p>
          </div>
          <Link href={`/admin/customers/${ticket.user.id}`} className="ml-auto text-xs text-blue-400 hover:underline">
            View customer →
          </Link>
        </div>
      </div>

      <TicketThread
        ticketId={ticket.id}
        messages={ticket.messages.map((m: typeof ticket.messages[0]) => ({
          id: m.id,
          message: m.message,
          fileUrl: m.fileUrl,
          createdAt: m.createdAt,
          isFromAdmin: m.senderId !== ticket.userId,
          sender: {
            name: m.sender.profile
              ? `${m.sender.profile.firstName} ${m.sender.profile.lastName}`
              : m.sender.email,
            avatarUrl: m.sender.profile?.avatarUrl ?? null,
            isCurrentUser: m.senderId === adminUser.id,
          },
        }))}
        isClosed={ticket.status === 'CLOSED'}
        currentUserId={adminUser.id}
      />
    </div>
  );
}
