'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Loader2, Send, CheckCircle } from 'lucide-react';

interface FormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const inputCls = 'w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors';

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>();

  async function onSubmit(data: FormData) {
    // Simulate form submission — in production, call a Server Action or email service
    await new Promise((r) => setTimeout(r, 800));
    console.log('Contact form:', data);
    setSent(true);
    toast.success('Message sent! We\'ll be in touch soon.');
  }

  if (sent) {
    return (
      <div className="text-center py-12">
        <CheckCircle size={48} className="mx-auto text-green-500 mb-4" />
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Message sent!</h3>
        <p className="text-slate-500 dark:text-slate-400">We&apos;ll get back to you within 24 hours.</p>
        <button onClick={() => setSent(false)} className="mt-5 text-sm text-blue-600 dark:text-blue-400 hover:underline">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Full name *
          </label>
          <input
            {...register('name', { required: 'Name is required' })}
            placeholder="John Doe"
            className={inputCls}
          />
          {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Email address *
          </label>
          <input
            {...register('email', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' } })}
            type="email"
            placeholder="you@example.com"
            className={inputCls}
          />
          {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
          Subject *
        </label>
        <input
          {...register('subject', { required: 'Subject is required' })}
          placeholder="What can we help you with?"
          className={inputCls}
        />
        {errors.subject && <p className="mt-1 text-xs text-red-500">{errors.subject.message}</p>}
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
          Message *
        </label>
        <textarea
          {...register('message', { required: 'Message is required', minLength: { value: 20, message: 'Please provide more detail' } })}
          rows={5}
          placeholder="Tell us more about what you need…"
          className={`${inputCls} resize-none`}
        />
        {errors.message && <p className="mt-1 text-xs text-red-500">{errors.message.message}</p>}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm transition-all hover:shadow-lg hover:shadow-blue-600/25"
      >
        {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        {isSubmitting ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
