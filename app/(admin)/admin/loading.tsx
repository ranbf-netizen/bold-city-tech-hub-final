import { StatCardSkeleton } from '@/components/shared/Skeletons';
export default function Loading() {
  return (
    <div className="space-y-8">
      <div className="skeleton h-8 w-48 rounded" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({length:4}).map((_,i)=><StatCardSkeleton key={i} />)}</div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-800 rounded-2xl border border-slate-700 p-5">
          <div className="skeleton h-5 w-48 rounded mb-5" />
          <div className="skeleton h-56 w-full rounded-xl" />
        </div>
        <div className="bg-slate-800 rounded-2xl border border-slate-700 p-5 space-y-3">
          <div className="skeleton h-5 w-32 rounded" />
          {Array.from({length:5}).map((_,i)=><div key={i} className="skeleton h-10 w-full rounded-xl" />)}
        </div>
      </div>
    </div>
  );
}
