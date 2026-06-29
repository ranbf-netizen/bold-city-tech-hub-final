'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Send, Loader2, Download, Lock } from 'lucide-react';
import { replyToTicket, closeTicket } from '@/lib/actions/tickets';
import { cn, getInitials, timeAgo } from '@/lib/utils';

interface Message {
  id: string;
  message: string;
  fileUrl: string | null;
  createdAt: Date;
  isFromAdmin: boolean;
  sender: {
    name: string;
    avatarUrl: string | null;
    isCurrentUser: boolean;
  };
}

interface TicketThreadProps {
  ticketId: string;
  messages: Message[];
  isClosed: boolean;
  currentUserId: string;
}

export function TicketThread({ ticketId, messages, isClosed }: TicketThreadProps) {
  const router = useRouter();
  const [reply, setReply] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!reply.trim()) return;
    setIsPending(true);
    try {
      const result = await replyToTicket({ ticketId, message: reply.trim() });
      if (result.success) {
        setReply('');
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setIsPending(false);
    }
  }

  async function handleClose() {
    setIsClosing(true);
    try {
      const result = await closeTicket(ticketId);
      if (result.success) {
        toast.success('Ticket closed.');
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setIsClosing(false);
    }
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
      {/* Messages */}
      <div className="divide-y divide-slate-100 dark:divide-slate-700 max-h-[500px] overflow-y-auto">
        {messages.map((msg) => {
          const isUser = msg.sender.isCurrentUser;
          const initials = msg.sender.name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);

          return (
            <div
              key={msg.id}
              className={cn(
                'flex gap-3 p-5',
                isUser ? 'flex-row-reverse' : 'flex-row'
              )}
            >
              {/* Avatar */}
              <div className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold text-white',
                isUser
                  ? 'bg-gradient-to-br from-blue-600 to-cyan-500'
                  : 'bg-gradient-to-br from-purple-600 to-pink-500'
              )}>
                {msg.sender.avatarUrl
                  ? <img src={msg.sender.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover" />
                  : initials}
              </div>

              {/* Bubble */}
              <div className={cn('max-w-[75%] space-y-1', isUser ? 'items-end' : 'items-start')}>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {isUser ? 'You' : msg.sender.name}
                  </span>
                  {!isUser && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 font-medium">
                      Support
                    </span>
                  )}
                  <span className="text-[11px] text-slate-400">{timeAgo(msg.createdAt)}</span>
                </div>

                <div className={cn(
                  'px-4 py-3 rounded-2xl text-sm leading-relaxed',
                  isUser
                    ? 'bg-blue-600 text-white rounded-tr-sm'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-tl-sm'
                )}>
                  {msg.message}
                </div>

                {msg.fileUrl && (
                  <a
                    href={msg.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <Download size={12} /> Attached file
                  </a>
                )}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Reply form / closed state */}
      {isClosed ? (
        <div className="flex items-center gap-2 p-5 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700">
          <Lock size={14} className="text-slate-400" />
          <p className="text-sm text-slate-500">This ticket is closed.</p>
        </div>
      ) : (
        <div className="border-t border-slate-200 dark:border-slate-700 p-4">
          <form onSubmit={handleReply} className="flex gap-3">
            <textarea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Type your reply…"
              rows={2}
              disabled={isPending}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleReply(e as any);
                }
              }}
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm placeholder-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            />
            <div className="flex flex-col gap-2">
              <button
                type="submit"
                disabled={isPending || !reply.trim()}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-sm transition-colors flex items-center gap-2"
              >
                {isPending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                Send
              </button>
              <button
                type="button"
                onClick={handleClose}
                disabled={isClosing}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                Close ticket
              </button>
            </div>
          </form>
          <p className="text-[11px] text-slate-400 mt-2">Press Enter to send · Shift+Enter for new line</p>
        </div>
      )}
    </div>
  );
}
