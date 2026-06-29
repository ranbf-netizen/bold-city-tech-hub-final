import { NotificationSkeleton } from '@/components/shared/Skeletons';
export default function Loading() {
  return (
    <div className="max-w-2xl space-y-6">
      <div className="skeleton h-8 w-40 rounded" />
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700">
        {Array.from({length:6}).map((_,i)=><NotificationSkeleton key={i} />)}
      </div>
    </div>
  );
}
