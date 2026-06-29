import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { NotificationList } from '@/components/dashboard/NotificationList';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Notifications' };

export default async function NotificationsPage() {
  const user = await requireAuth();

  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Notifications</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            {notifications.filter((n: { isRead: boolean }) => !n.isRead).length} unread
          </p>
        </div>
      </div>

      <NotificationList notifications={notifications} />
    </div>
  );
}
