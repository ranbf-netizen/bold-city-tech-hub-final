'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Star, Loader2 } from 'lucide-react';
import { createReview } from '@/lib/actions/reviews';

interface ReviewFormProps {
  serviceId: string;
  serviceName: string;
  existingRating?: number;
  existingComment?: string;
  onDone?: () => void;
}

export function ReviewForm({
  serviceId,
  serviceName,
  existingRating = 0,
  existingComment = '',
  onDone,
}: ReviewFormProps) {
  const [rating, setRating] = useState(existingRating);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState(existingComment);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rating) {
      toast.error('Please select a star rating.');
      return;
    }
    setIsPending(true);
    try {
      const result = await createReview({ serviceId, rating, comment: comment || undefined });
      if (result.success) {
        toast.success('Review submitted. Thank you!');
        onDone?.();
      } else {
        toast.error(result.error);
      }
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Rate {serviceName}
        </p>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(0)}
              onClick={() => setRating(star)}
              className="p-0.5 transition-transform hover:scale-110"
              aria-label={`Rate ${star} star${star !== 1 ? 's' : ''}`}
            >
              <Star
                size={28}
                className={
                  star <= (hovered || rating)
                    ? 'fill-yellow-400 stroke-yellow-400'
                    : 'stroke-slate-300 dark:stroke-slate-600'
                }
              />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          Comments <span className="text-slate-400 font-normal">(optional)</span>
        </label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Tell us about your experience…"
          rows={3}
          maxLength={1000}
          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm placeholder-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
        />
        <p className="text-xs text-slate-400 text-right mt-1">{comment.length}/1000</p>
      </div>

      <button
        type="submit"
        disabled={isPending || !rating}
        className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2"
      >
        {isPending ? <Loader2 size={15} className="animate-spin" /> : null}
        {existingRating ? 'Update review' : 'Submit review'}
      </button>
    </form>
  );
}
