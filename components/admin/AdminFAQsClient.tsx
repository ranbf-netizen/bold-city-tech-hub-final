'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Trash2, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { createFAQ, deleteFAQ } from '@/lib/actions/admin';

interface FormData { question: string; answer: string; category?: string; sortOrder?: string }
interface FAQ { id: string; question: string; answer: string; category: string | null; sortOrder: number; isActive: boolean }
interface AdminFAQsClientProps { faqs: FAQ[] }

const inputCls = 'w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500';

export function AdminFAQsClient({ faqs }: AdminFAQsClientProps) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<FormData>();

  async function onSubmit(data: FormData) {
    if (!data.question?.trim() || !data.answer?.trim()) {
      toast.error('Question and answer are required.'); return;
    }
    const result = await createFAQ({
      question: data.question.trim(),
      answer: data.answer.trim(),
      category: data.category?.trim() || undefined,
      sortOrder: data.sortOrder ? parseInt(data.sortOrder, 10) : 0,
      isActive: true,
    });
    if (result.success) { toast.success('FAQ created.'); reset(); setShowForm(false); router.refresh(); }
    else toast.error(result.error);
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this FAQ?')) return;
    const result = await deleteFAQ(id);
    if (result.success) { toast.success('Deleted.'); router.refresh(); } else toast.error(result.error);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-white">FAQs</h1><p className="text-slate-400 text-sm mt-0.5">{faqs.length} questions</p></div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"><Plus size={15} /> New FAQ</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="bg-slate-800 rounded-2xl border border-slate-700 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white">Add FAQ</h2>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Question *</label>
            <input {...register('question')} placeholder="How do I…?" className={inputCls} />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Answer *</label>
            <textarea {...register('answer')} rows={4} placeholder="The answer…" className={`${inputCls} resize-none`} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Category</label>
              <input {...register('category')} placeholder="e.g. Orders" className={inputCls} />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Sort order</label>
              <input {...register('sortOrder')} type="number" placeholder="0" className={inputCls} />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl text-sm text-slate-400 border border-slate-700 hover:bg-slate-700 transition-colors">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold disabled:opacity-50 transition-colors">
              {isSubmitting && <Loader2 size={13} className="animate-spin" />} Create
            </button>
          </div>
        </form>
      )}

      <div className="bg-slate-800 rounded-2xl border border-slate-700 divide-y divide-slate-700/50">
        {faqs.length === 0 ? (
          <div className="px-5 py-12 text-center text-slate-500">No FAQs yet</div>
        ) : faqs.map((faq) => (
          <div key={faq.id} className="group">
            <div className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-slate-700/30 transition-colors" onClick={() => setExpanded(expanded === faq.id ? null : faq.id)}>
              <div className="flex items-start gap-3 min-w-0">
                <span className="text-blue-400 font-bold text-sm mt-0.5 flex-shrink-0">Q</span>
                <p className="text-slate-200 font-medium text-sm">{faq.question}</p>
              </div>
              <div className="flex items-center gap-3 ml-4 flex-shrink-0">
                {faq.category && <span className="text-xs text-slate-500 bg-slate-700 px-2 py-0.5 rounded-full">{faq.category}</span>}
                <button onClick={(e) => { e.stopPropagation(); handleDelete(faq.id); }} className="text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={13} /></button>
                {expanded === faq.id ? <ChevronUp size={15} className="text-slate-500" /> : <ChevronDown size={15} className="text-slate-500" />}
              </div>
            </div>
            {expanded === faq.id && (
              <div className="px-5 pb-4 text-sm text-slate-400 leading-relaxed pl-14">{faq.answer}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
