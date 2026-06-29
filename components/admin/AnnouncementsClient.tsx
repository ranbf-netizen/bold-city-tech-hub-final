'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Trash2, Loader2, Megaphone } from 'lucide-react';
import { createAnnouncement, deleteAnnouncement } from '@/lib/actions/admin';
import { formatDate } from '@/lib/utils';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const schema = z.object({
  title: z.string().min(3).max(150),
  message: z.string().min(5).max(1000),
  type: z.enum(['info', 'warning', 'success']),
});
type FormData = z.infer<typeof schema>;

interface Announcement { id: string; title: string; message: string; type: string; isActive: boolean; createdAt: Date }
interface AnnouncementsClientProps { announcements: Announcement[] }

const typeColors: Record<string, string> = {
  info: 'bg-blue-600/20 text-blue-400', warning: 'bg-yellow-600/20 text-yellow-400', success: 'bg-green-600/20 text-green-400',
};
const inputCls = 'w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500';

export function AnnouncementsClient({ announcements }: AnnouncementsClientProps) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema), defaultValues: { type: 'info' },
  });

  async function onSubmit(data: FormData) {
    const result = await createAnnouncement({ ...data, isActive: true });
    if (result.success) { toast.success('Announcement created.'); reset(); setShowForm(false); router.refresh(); }
    else toast.error(result.error);
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this announcement?')) return;
    const result = await deleteAnnouncement(id);
    if (result.success) { toast.success('Deleted.'); router.refresh(); } else toast.error(result.error);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-white">Announcements</h1><p className="text-slate-400 text-sm mt-0.5">{announcements.length} announcements</p></div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"><Plus size={15} /> New announcement</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="bg-slate-800 rounded-2xl border border-slate-700 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white">Create announcement</h2>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Title *</label>
            <input {...register('title')} placeholder="Announcement title" className={inputCls} />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Message *</label>
            <textarea {...register('message')} rows={3} placeholder="What do you want to announce?" className={`${inputCls} resize-none`} />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Type</label>
            <select {...register('type')} className={inputCls}>
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="success">Success</option>
            </select>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl text-sm text-slate-400 border border-slate-700 hover:bg-slate-700 transition-colors">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold disabled:opacity-50 transition-colors">
              {isSubmitting && <Loader2 size={13} className="animate-spin" />} Create
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {announcements.length === 0 ? (
          <div className="bg-slate-800 rounded-2xl border border-slate-700 py-16 text-center">
            <Megaphone size={36} className="mx-auto text-slate-600 mb-3" />
            <p className="text-slate-500">No announcements yet</p>
          </div>
        ) : announcements.map((a) => (
          <div key={a.id} className="bg-slate-800 rounded-2xl border border-slate-700 p-5 group">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0 ${typeColors[a.type] ?? 'bg-slate-700 text-slate-400'}`}>{a.type}</span>
                <div>
                  <p className="font-semibold text-white">{a.title}</p>
                  <p className="text-sm text-slate-400 mt-1">{a.message}</p>
                  <p className="text-xs text-slate-600 mt-2">{formatDate(a.createdAt)}</p>
                </div>
              </div>
              <button onClick={() => handleDelete(a.id)} className="text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"><Trash2 size={15} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
