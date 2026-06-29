import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ProfileForm } from '@/components/dashboard/ProfileForm';
import { getInitials, formatDate } from '@/lib/utils';
import { User, Mail, Calendar, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'My Profile' };

export default async function ProfilePage() {
  const user = await requireAuth();

  const profile = await prisma.profile.findUnique({
    where: { userId: user.id },
  });

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { createdAt: true, emailVerified: true },
  });

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My profile</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Manage your personal information and account details
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Avatar card */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 flex flex-col items-center text-center">
          {/* Avatar */}
          <div className="relative mb-4">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center">
              {profile?.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt="Profile"
                  className="w-20 h-20 rounded-2xl object-cover"
                />
              ) : (
                <span className="text-white text-2xl font-extrabold">
                  {profile
                    ? getInitials(profile.firstName, profile.lastName)
                    : <User size={28} />}
                </span>
              )}
            </div>
          </div>

          <h2 className="font-bold text-slate-900 dark:text-white text-lg">
            {profile ? `${profile.firstName} ${profile.lastName}` : 'Your Name'}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">{user.email}</p>

          {/* Meta info */}
          <div className="w-full mt-5 space-y-3 text-left">
            <div className="flex items-center gap-2.5 text-sm text-slate-500 dark:text-slate-400">
              <Mail size={14} className="flex-shrink-0" />
              <span className="truncate">{user.email}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-slate-500 dark:text-slate-400">
              <Calendar size={14} className="flex-shrink-0" />
              <span>Joined {dbUser ? formatDate(dbUser.createdAt) : '—'}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm">
              <ShieldCheck size={14} className="flex-shrink-0 text-green-500" />
              <span className={dbUser?.emailVerified ? 'text-green-600 dark:text-green-400' : 'text-orange-500'}>
                {dbUser?.emailVerified ? 'Email verified' : 'Email not verified'}
              </span>
            </div>
          </div>

          {/* Role badge */}
          <div className="mt-4 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800">
            <span className="text-xs font-semibold text-blue-700 dark:text-blue-400 capitalize">
              {user.role.toLowerCase().replace('_', ' ')}
            </span>
          </div>
        </div>

        {/* Edit form */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-5">
            Personal information
          </h2>
          <ProfileForm
            defaultValues={{
              firstName: profile?.firstName ?? '',
              lastName: profile?.lastName ?? '',
              phone: profile?.phone ?? '',
              address: profile?.address ?? '',
              city: profile?.city ?? '',
              country: profile?.country ?? '',
              bio: profile?.bio ?? '',
            }}
          />
        </div>
      </div>
    </div>
  );
}
