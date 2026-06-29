import { TrendingUp, TrendingDown, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    direction: 'up' | 'down';
    label?: string;
  };
  color?: 'blue' | 'green' | 'purple' | 'orange' | 'cyan';
  className?: string;
}

const colorMap = {
  blue:   { bg: 'bg-blue-50 dark:bg-blue-950',   icon: 'text-blue-600 dark:text-blue-400',   ring: 'bg-blue-100 dark:bg-blue-900' },
  green:  { bg: 'bg-green-50 dark:bg-green-950',  icon: 'text-green-600 dark:text-green-400',  ring: 'bg-green-100 dark:bg-green-900' },
  purple: { bg: 'bg-purple-50 dark:bg-purple-950',icon: 'text-purple-600 dark:text-purple-400',ring: 'bg-purple-100 dark:bg-purple-900' },
  orange: { bg: 'bg-orange-50 dark:bg-orange-950',icon: 'text-orange-600 dark:text-orange-400',ring: 'bg-orange-100 dark:bg-orange-900' },
  cyan:   { bg: 'bg-cyan-50 dark:bg-cyan-950',    icon: 'text-cyan-600 dark:text-cyan-400',    ring: 'bg-cyan-100 dark:bg-cyan-900' },
};

export function StatCard({ title, value, icon: Icon, trend, color = 'blue', className }: StatCardProps) {
  const colors = colorMap[color];

  return (
    <div className={cn(
      'bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 hover:shadow-md transition-shadow duration-200',
      className
    )}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            {title}
          </p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {value}
          </p>
          {trend && (
            <div className={cn(
              'flex items-center gap-1 mt-2 text-xs font-medium',
              trend.direction === 'up' ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'
            )}>
              {trend.direction === 'up' ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
              <span>{trend.value}% {trend.label ?? 'vs last month'}</span>
            </div>
          )}
        </div>
        <div className={cn('p-2.5 rounded-xl flex-shrink-0', colors.ring)}>
          <Icon size={20} className={colors.icon} />
        </div>
      </div>
    </div>
  );
}
