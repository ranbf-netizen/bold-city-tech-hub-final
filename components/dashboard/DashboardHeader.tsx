'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, Bell, Sun, Moon, Search } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useNotificationStore } from '@/store/useNotificationStore';
import { getInitials, cn } from '@/lib/utils';
import type { AuthUser } from '@/lib/auth';

interface DashboardHeaderProps {
  user: AuthUser;
  onMenuClick: () => void;
  title?: string;
}

export function DashboardHeader({ user, onMenuClick, title }: DashboardHeaderProps) {
  const { theme, setTheme } = useTheme();
  const unreadCount = useNotificationStore((s) => s.unreadCount);

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 px-4 sm:px-6 h-14 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800">
      {/* Mobile menu button */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        aria-label="Open navigation"
      >
        <Menu size={20} />
      </button>

      {/* Page title */}
      {title && (
        <h1 className="hidden sm:block text-sm font-semibold text-slate-800 dark:text-white">
          {title}
        </h1>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Right controls */}
      <div className="flex items-center gap-1">
        {/* Theme toggle */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications */}
        <Link
          href="/dashboard/notifications"
          className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center leading-none">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>

        {/* Avatar */}
        <Link
          href="/dashboard/profile"
          className="ml-1 w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center flex-shrink-0 hover:ring-2 hover:ring-blue-500 hover:ring-offset-2 dark:hover:ring-offset-slate-900 transition-all"
        >
          {user.profile?.avatarUrl ? (
            <img src={user.profile.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover" />
          ) : (
            <span className="text-white text-xs font-bold">
              {user.profile ? getInitials(user.profile.firstName, user.profile.lastName) : '?'}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
