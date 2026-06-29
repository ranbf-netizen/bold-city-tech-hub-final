'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2, ChevronDown } from 'lucide-react';
import { updateUserRole } from '@/lib/actions/admin';
import { getInitials, formatDate } from '@/lib/utils';

interface User {
  id: string; email: string; role: string; createdAt: Date;
  profile: { firstName: string; lastName: string } | null;
}
interface RoleManagerProps { users: User[] }

const roleColors: Record<string, string> = {
  GUEST: 'bg-slate-700 text-slate-400',
  CUSTOMER: 'bg-blue-600/20 text-blue-400',
  ADMIN: 'bg-purple-600/20 text-purple-400',
  SUPER_ADMIN: 'bg-red-600/20 text-red-400',
};

export function RoleManager({ users }: RoleManagerProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  async function handleRoleChange(userId: string, newRole: string) {
    setLoading(userId);
    const result = await updateUserRole(userId, newRole);
    if (result.success) { toast.success('Role updated.'); router.refresh(); }
    else toast.error(result.error);
    setLoading(null);
  }

  return (
    <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-700">
            {['User', 'Email', 'Current role', 'Change role', 'Joined'].map((h) => (
              <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-700/50">
          {users.map((user) => (
            <tr key={user.id} className="hover:bg-slate-700/20">
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {user.profile ? getInitials(user.profile.firstName, user.profile.lastName) : '?'}
                  </div>
                  <span className="font-medium text-slate-200">
                    {user.profile ? `${user.profile.firstName} ${user.profile.lastName}` : '—'}
                  </span>
                </div>
              </td>
              <td className="px-5 py-3.5 text-slate-400">{user.email}</td>
              <td className="px-5 py-3.5">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${roleColors[user.role] ?? 'bg-slate-700 text-slate-400'}`}>
                  {user.role.replace('_', ' ')}
                </span>
              </td>
              <td className="px-5 py-3.5">
                {loading === user.id ? (
                  <Loader2 size={16} className="animate-spin text-blue-400" />
                ) : (
                  <div className="relative">
                    <select
                      defaultValue={user.role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      className="appearance-none pl-3 pr-8 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                    >
                      <option value="CUSTOMER">Customer</option>
                      <option value="ADMIN">Admin</option>
                      <option value="SUPER_ADMIN">Super Admin</option>
                    </select>
                    <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                  </div>
                )}
              </td>
              <td className="px-5 py-3.5 text-slate-500 text-xs">{formatDate(user.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
