import { ServicesGridSkeleton } from '@/components/shared/Skeletons';
export default function Loading() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="skeleton h-4 w-24 rounded mb-3" />
          <div className="skeleton h-10 w-64 rounded mb-2" />
          <div className="skeleton h-4 w-48 rounded" />
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-4 mb-6">
          <div className="skeleton h-12 w-full rounded-xl" />
          <div className="flex gap-2"><div className="skeleton h-8 w-16 rounded-full" /><div className="skeleton h-8 w-28 rounded-full" /><div className="skeleton h-8 w-24 rounded-full" /></div>
        </div>
        <ServicesGridSkeleton count={8} />
      </div>
    </div>
  );
}
