'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Bell, Package, MessageSquare, Megaphone, CheckCheck } from 'lucide-react';
import { markNotificationRead, markAllNotificationsRead } from '@/lib/actions/notifications';
import { timeAgo, cn } from '@/lib/utils';

type NotificationType = 'ORDER_UPDATE' | 'SUPPORT_REPLY' | 'ANNOUNCEMENT' | 'SYSTEM' | 'REVIEW_REQUEST';

interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  link: string | null;
  createdAt: Date;
}

const typeConfig: Record<NotificationType, { icon: React.ElementType; color: string }> = {
  ORDER_UPDATE:   { icon: Package,      color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950' },
  SUPPORT_REPLY:  { icon: MessageSquare,color: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950' },
  ANNOUNCEMENT:   { icon: Megaphone,    color: 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950' },
  SYSTEM:         { icon: Bell,         color: 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800' },
  REVIEW_REQUEST: { icon: Bell,         color: 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950' },
};

interface NotificationListProps {
  notifications: NotificationItem[];
}

export function NotificationList({ notifications }: NotificationListProps) {
  const router = useRouter();
  const [markingAll, setMarkingAll] = useState(false);

  const hasUnread = notifications.some((n) => !n.isRead);

  async function handleMarkAll() {
    setMarkingAll(true);
    try {
      await markAllNotificationsRead();
      toast.success('All notifications marked as read.');
      router.refresh();
    } finally {
      setMarkingAll(false);
    }
  }

  async function handleRead(id: string) {
    await markNotificationRead(id);
    router.refresh();
  }

  if (notifications.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 py-16 text-center">
        <Bell size={36} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
        <p className="text-slate-500 font-medium">All caught up</p>
        <p className="text-slate-400 text-sm mt-1">No notifications yet.</p>
      </div>
    );
  }

  return (
    <div>
      {hasUnread && (
        <div className="flex justify-end mb-3">
          <button
            onClick={handleMarkAll}
            disabled={markingAll}
            className="flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-50"
          >
            <CheckCheck size={13} />
            Mark all as read
          </button>
        </div>
      )}

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700 overflow-hidden">
        {notifications.map((n) => {
          const config = typeConfig[n.type] ?? typeConfig.SYSTEM;
          const Icon = config.icon;
          const Wrapper = n.link ? Link : 'div';
          const wrapperProps = n.link ? { href: n.link } : {};

          return (
            <Wrapper
              key={n.id}
              {...(wrapperProps as any)}
              onClick={() => !n.isRead && handleRead(n.id)}
              className={cn(
                'flex items-start gap-4 px-5 py-4 transition-colors',
                !n.isRead ? 'bg-blue-50/50 dark:bg-blue-950/20' : '',
                n.link ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50' : ''
              )}
            >
              {/* Icon */}
              <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5', config.color)}>
                <Icon size={16} />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className={cn(
                    'text-sm leading-tight',
                    n.isRead ? 'font-medium text-slate-600 dark:text-slate-400' : 'font-semibold text-slate-900 dark:text-white'
                  )}>
                    {n.title}
                  </p>
                  <span className="text-[11px] text-slate-400 flex-shrink-0 mt-0.5">
                    {timeAgo(n.createdAt)}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{n.message}</p>
              </div>

              {/* Unread dot */}
              {!n.isRead && (
                <div className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0 mt-2" />
              )}
            </Wrapper>
          );
        })}
      </div>
    </div>
  );
}
