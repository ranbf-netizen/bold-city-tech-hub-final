import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AnnouncementsClient } from '@/components/admin/AnnouncementsClient';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Announcements — Admin' };

export default async function AdminAnnouncementsPage() {
  await requireRole('ADMIN');
  const announcements = await prisma.announcement.findMany({ orderBy: { createdAt: 'desc' } });
  return <AnnouncementsClient announcements={announcements} />;
}
