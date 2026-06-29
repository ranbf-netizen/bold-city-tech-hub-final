'use client';

import Link from 'next/link';
import { Menu, Bell, Sun, Moon } from 'lucide-react';
import { useTheme } from 'next-themes';
import { getInitials } from '@/lib/utils';
import type { AuthUser } from '@/lib/auth';

interface AdminHeaderProps {
  user: AuthUser;
  onMenuClick: () => void;
}

export function AdminHeader({ user, onMenuClick }: AdminHeaderProps) {
  const { theme, setTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 px-4 sm:px-6 h-14 bg-slate-900/95 backdrop-blur-xl border-b border-slate-800">
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-lg text-slate-400 hover:bg-slate-800 transition-colors"
        aria-label="Open navigation"
      >
        <Menu size={20} />
      </button>

      <div className="flex-1" />

      <div className="flex items-center gap-1">
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 transition-colors"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 transition-colors" aria-label="Notifications">
          <Bell size={18} />
        </button>

        <div className="ml-1 w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center flex-shrink-0">
          {user.profile?.avatarUrl ? (
            <img src={user.profile.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover" />
          ) : (
            <span className="text-white text-xs font-bold">
              {user.profile ? getInitials(user.profile.firstName, user.profile.lastName) : 'A'}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
