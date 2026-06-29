'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, ShoppingBag, Users, Settings2, Tag,
  Briefcase, FileText, Ticket, Megaphone, BarChart3,
  ImageIcon, Shield, ScrollText, HelpCircle, Star,
  LogOut, X, Percent,
} from 'lucide-react';
import { Logo } from '@/components/shared/Logo';
import { logoutUser } from '@/lib/actions/auth';
import { cn } from '@/lib/utils';

const navGroups = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', href: '/admin', icon: LayoutDashboard, exact: true },
      { label: 'Analytics', href: '/admin/reports', icon: BarChart3 },
    ],
  },
  {
    label: 'Commerce',
    items: [
      { label: 'Orders', href: '/admin/orders', icon: ShoppingBag },
      { label: 'Services', href: '/admin/services', icon: Tag },
      { label: 'Categories', href: '/admin/categories', icon: Settings2 },
      { label: 'Coupons', href: '/admin/coupons', icon: Percent },
    ],
  },
  {
    label: 'People',
    items: [
      { label: 'Customers', href: '/admin/customers', icon: Users },
      { label: 'Support', href: '/admin/support', icon: Ticket },
    ],
  },
  {
    label: 'Content',
    items: [
      { label: 'Portfolio', href: '/admin/portfolio', icon: Briefcase },
      { label: 'Blog', href: '/admin/blog', icon: FileText },
      { label: 'Testimonials', href: '/admin/testimonials', icon: Star },
      { label: 'FAQs', href: '/admin/faqs', icon: HelpCircle },
      { label: 'Announcements', href: '/admin/announcements', icon: Megaphone },
      { label: 'Media', href: '/admin/media', icon: ImageIcon },
    ],
  },
  {
    label: 'System',
    items: [
      { label: 'Roles', href: '/admin/roles', icon: Shield },
      { label: 'Activity Logs', href: '/admin/logs', icon: ScrollText },
      { label: 'Settings', href: '/admin/settings', icon: Settings2 },
    ],
  },
];

interface AdminSidebarProps {
  onClose?: () => void;
}

export function AdminSidebar({ onClose }: AdminSidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <aside className="flex flex-col h-full bg-slate-900 border-r border-slate-800">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
        <Logo variant="white" />
        {onClose && (
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400">
            <X size={18} />
          </button>
        )}
      </div>

      {/* Label */}
      <div className="px-5 py-2.5 border-b border-slate-800">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-cyan-500">
          Admin Panel
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-3 overflow-y-auto space-y-5">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-600">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150',
                      active
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    )}
                  >
                    <item.icon size={16} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-3 py-3 border-t border-slate-800 space-y-1">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-500 hover:bg-slate-800 hover:text-slate-300 transition-colors"
        >
          ← Customer portal
        </Link>
        <form action={logoutUser}>
          <button
            type="submit"
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-950/30 transition-colors"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
