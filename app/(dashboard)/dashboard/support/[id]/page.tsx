import { notFound } from 'next/navigation';
import Link from 'next/link';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { TicketThread } from '@/components/dashboard/TicketThread';
import { formatDate, cn } from '@/lib/utils';
import { ArrowLeft, MessageSquare } from 'lucide-react';
import type { Metadata } from 'next';

interface PageProps { params: Promise<{ id: string }> }
export const metadata: Metadata = { title: 'Support Ticket' };

const statusColors = {
  OPEN:        'bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-400 dark:border-green-800',
  IN_PROGRESS: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-400 dark:border-blue-800',
  RESOLVED:    'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
  CLOSED:      'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-500 dark:border-slate-700',
};

export default async function TicketDetailPage({ params }: PageProps) {
  const user = await requireAuth();
  const { id } = await params;

  const ticket = await prisma.supportTicket.findFirst({
    where: { id, userId: user.id },
    include: {
      messages: {
        include: {
          sender: {
            include: { profile: { select: { firstName: true, lastName: true, avatarUrl: true } } },
          },
        },
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  if (!ticket) notFound();

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Back */}
      <Link
        href="/dashboard/support"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
      >
        <ArrowLeft size={14} /> Back to support
      </Link>

      {/* Ticket header */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950 flex items-center justify-center flex-shrink-0">
              <MessageSquare size={18} className="text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 dark:text-white text-lg leading-tight">
                {ticket.subject}
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Opened {formatDate(ticket.createdAt)} · {ticket.messages.length} message{ticket.messages.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <span className={cn('px-3 py-1 rounded-full text-xs font-semibold border', statusColors[ticket.status as keyof typeof statusColors])}>
            {ticket.status.replace('_', ' ')}
          </span>
        </div>
      </div>

      {/* Thread */}
      <TicketThread
        ticketId={ticket.id}
        messages={ticket.messages.map((m: typeof ticket.messages[0]) => ({
          id: m.id,
          message: m.message,
          fileUrl: m.fileUrl,
          createdAt: m.createdAt,
          isFromAdmin: false,
          sender: {
            name: m.sender.profile
              ? `${m.sender.profile.firstName} ${m.sender.profile.lastName}`
              : m.sender.email,
            avatarUrl: m.sender.profile?.avatarUrl ?? null,
            isCurrentUser: m.senderId === user.id,
          },
        }))}
        isClosed={ticket.status === 'CLOSED'}
        currentUserId={user.id}
      />
    </div>
  );
}
