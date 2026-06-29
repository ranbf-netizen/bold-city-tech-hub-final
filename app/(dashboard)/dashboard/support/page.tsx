import Link from 'next/link';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { NewTicketForm } from '@/components/dashboard/NewTicketForm';
import { formatDate, cn } from '@/lib/utils';
import { MessageSquare, Plus, ChevronRight } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Support' };

const statusColors = {
  OPEN:        'bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-400 dark:border-green-800',
  IN_PROGRESS: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-400 dark:border-blue-800',
  RESOLVED:    'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
  CLOSED:      'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-500 dark:border-slate-700',
};

export default async function SupportPage() {
  const user = await requireAuth();

  const tickets = await prisma.supportTicket.findMany({
    where: { userId: user.id },
    include: {
      _count: { select: { messages: true } },
      messages: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
    orderBy: { updatedAt: 'desc' },
  });

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Support</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Get help from our team
          </p>
        </div>
      </div>

      {/* New ticket form */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
        <button
          onClick={() => {}}
          className="w-full px-5 py-4 flex items-center justify-between text-left"
          id="new-ticket-toggle"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950 flex items-center justify-center">
              <Plus size={16} className="text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-sm font-semibold text-slate-900 dark:text-white">Open a new ticket</span>
          </div>
        </button>
        <div className="px-5 pb-5">
          <NewTicketForm />
        </div>
      </div>

      {/* Tickets list */}
      <div>
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
          Your tickets ({tickets.length})
        </h2>

        {tickets.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 py-12 text-center">
            <MessageSquare size={36} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-slate-500 font-medium">No tickets yet</p>
            <p className="text-slate-400 text-sm mt-1">Open a ticket above if you need help.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tickets.map((ticket: typeof tickets[0]) => (
              <Link
                key={ticket.id}
                href={`/dashboard/support/${ticket.id}`}
                className="group block bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-sm transition-all p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950 flex items-center justify-center flex-shrink-0">
                      <MessageSquare size={16} className="text-purple-600 dark:text-purple-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-white truncate">{ticket.subject}</p>
                      {ticket.messages[0] && (
                        <p className="text-xs text-slate-400 mt-0.5 truncate">
                          {ticket.messages[0].message}
                        </p>
                      )}
                      <p className="text-xs text-slate-400 mt-1">
                        {ticket._count.messages} message{ticket._count.messages !== 1 ? 's' : ''} · Updated {formatDate(ticket.updatedAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={cn(
                      'px-2.5 py-1 rounded-full text-[11px] font-semibold border',
                      statusColors[ticket.status as keyof typeof statusColors]
                    )}>
                      {ticket.status.replace('_', ' ')}
                    </span>
                    <ChevronRight size={15} className="text-slate-300 group-hover:text-slate-500 transition-colors" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
