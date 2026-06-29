import { CheckCircle, Circle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { OrderStatus } from '@/types/prisma';

const TIMELINE_STEPS: { status: OrderStatus; label: string; description: string }[] = [
  { status: 'PENDING', label: 'Order received', description: 'Your order has been received and is awaiting confirmation.' },
  { status: 'CONFIRMED', label: 'Confirmed', description: 'Your order has been confirmed and work will begin shortly.' },
  { status: 'PROCESSING', label: 'In progress', description: "We're actively working on your order." },
  { status: 'COMPLETED', label: 'Completed', description: 'Your order is complete and ready for download.' },
];

const STATUS_ORDER: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PROCESSING', 'WAITING_FOR_CLIENT', 'COMPLETED'];

interface OrderTimelineProps {
  currentStatus: OrderStatus;
}

export function OrderTimeline({ currentStatus }: OrderTimelineProps) {
  const isCancelled = currentStatus === 'CANCELLED' || currentStatus === 'REFUNDED';
  const currentIndex = STATUS_ORDER.indexOf(currentStatus);

  if (isCancelled) {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800">
        <div className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900 flex items-center justify-center flex-shrink-0">
          <span className="text-red-600 dark:text-red-400 text-sm font-bold">✕</span>
        </div>
        <div>
          <p className="font-semibold text-red-700 dark:text-red-400">
            Order {currentStatus === 'REFUNDED' ? 'refunded' : 'cancelled'}
          </p>
          <p className="text-xs text-red-500 dark:text-red-500 mt-0.5">
            {currentStatus === 'REFUNDED'
              ? 'A refund has been processed for this order.'
              : 'This order has been cancelled.'}
          </p>
        </div>
      </div>
    );
  }

  if (currentStatus === 'WAITING_FOR_CLIENT') {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800">
        <div className="w-8 h-8 rounded-full bg-orange-100 dark:bg-orange-900 flex items-center justify-center flex-shrink-0">
          <Clock size={16} className="text-orange-600 dark:text-orange-400" />
        </div>
        <div>
          <p className="font-semibold text-orange-700 dark:text-orange-400">Action needed</p>
          <p className="text-xs text-orange-500 dark:text-orange-500 mt-0.5">
            We need something from you to continue. Check admin notes or upload the required files below.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-0">
      {TIMELINE_STEPS.map((step, index) => {
        const stepIndex = STATUS_ORDER.indexOf(step.status);
        const isDone = currentIndex >= stepIndex && !isCancelled;
        const isActive = STATUS_ORDER[currentIndex] === step.status;
        const isLast = index === TIMELINE_STEPS.length - 1;

        return (
          <div key={step.status} className="flex gap-4">
            {/* Icon + line */}
            <div className="flex flex-col items-center">
              <div className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border-2 transition-all',
                isDone
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-400'
              )}>
                {isDone
                  ? <CheckCircle size={16} className="fill-white stroke-blue-600" />
                  : <Circle size={16} />}
              </div>
              {!isLast && (
                <div className={cn(
                  'w-0.5 h-10 mt-1 transition-colors',
                  index < currentIndex ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-700'
                )} />
              )}
            </div>

            {/* Content */}
            <div className={cn('pb-8', isLast && 'pb-0')}>
              <p className={cn(
                'text-sm font-semibold',
                isDone ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'
              )}>
                {step.label}
                {isActive && !isDone && (
                  <span className="ml-2 text-xs font-medium text-blue-600 dark:text-blue-400">← current</span>
                )}
              </p>
              {(isDone || isActive) && (
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed">
                  {step.description}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
