'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2, Send } from 'lucide-react';
import { createTicket } from '@/lib/actions/tickets';
import { z } from 'zod';

const schema = z.object({
  subject: z.string().min(5, 'Subject must be at least 5 characters').max(150),
  message: z.string().min(10, 'Please provide more detail').max(2000),
});
type FormData = z.infer<typeof schema>;

const inputCls = "w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors";

export function NewTicketForm() {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(data: FormData) {
    setIsPending(true);
    try {
      const result = await createTicket(data);
      if (result.success && result.data) {
        toast.success('Ticket opened! We\'ll get back to you soon.');
        reset();
        router.push(`/dashboard/support/${result.data.ticketId}`);
      } else if (!result.success) {
        toast.error(result.error);
      }
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 border-t border-slate-200 dark:border-slate-700 pt-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          Subject <span className="text-red-500">*</span>
        </label>
        <input
          {...register('subject')}
          placeholder="What do you need help with?"
          className={inputCls}
        />
        {errors.subject && <p className="mt-1.5 text-xs text-red-500">{errors.subject.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          Message <span className="text-red-500">*</span>
        </label>
        <textarea
          {...register('message')}
          placeholder="Describe your issue in detail…"
          rows={4}
          className={`${inputCls} resize-none`}
        />
        {errors.message && <p className="mt-1.5 text-xs text-red-500">{errors.message.message}</p>}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm transition-colors"
        >
          {isPending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
          Submit ticket
        </button>
      </div>
    </form>
  );
}
