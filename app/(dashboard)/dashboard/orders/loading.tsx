import { OrderCardSkeleton } from '@/components/shared/Skeletons';
export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="skeleton h-8 w-40 rounded" />
      <div className="flex gap-2">{Array.from({length:5}).map((_,i)=><div key={i} className="skeleton h-8 w-20 rounded-lg" />)}</div>
      <div className="space-y-3">{Array.from({length:5}).map((_,i)=><OrderCardSkeleton key={i} />)}</div>
    </div>
  );
}
