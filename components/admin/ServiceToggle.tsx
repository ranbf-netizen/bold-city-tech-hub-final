'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toggleServiceActive, toggleServiceFeatured } from '@/lib/actions/services';

interface ServiceToggleProps {
  serviceId: string;
  field: 'active' | 'featured';
  value: boolean;
  icon?: React.ReactNode;
}

export function ServiceToggle({ serviceId, field, value, icon }: ServiceToggleProps) {
  const router = useRouter();
  const [optimistic, setOptimistic] = useState(value);
  const [loading, setLoading] = useState(false);

  async function handleToggle() {
    setLoading(true);
    setOptimistic(!optimistic);
    try {
      if (field === 'active') await toggleServiceActive(serviceId);
      else await toggleServiceFeatured(serviceId);
      router.refresh();
    } catch {
      setOptimistic(optimistic); // revert
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${
        optimistic
          ? 'bg-green-600/20 text-green-400 hover:bg-green-600/30'
          : 'bg-slate-700 text-slate-500 hover:bg-slate-600'
      }`}
    >
      {icon}
      {optimistic ? 'Yes' : 'No'}
    </button>
  );
}
