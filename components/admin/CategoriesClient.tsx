'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Trash2, Loader2, Tag } from 'lucide-react';
import { createCategory, deleteCategory } from '@/lib/actions/admin';

interface FormData { name: string; slug: string; description?: string; iconName?: string; sortOrder?: string }
interface Category { id: string; name: string; slug: string; description: string | null; iconName: string | null; sortOrder: number; isActive: boolean; _count: { services: number } }
interface CategoriesClientProps { categories: Category[] }

const inputCls = 'w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500';

export function CategoriesClient({ categories }: CategoriesClientProps) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<FormData>();

  async function onSubmit(data: FormData) {
    if (!data.name?.trim() || !data.slug?.trim()) {
      toast.error('Name and slug are required.'); return;
    }
    if (!/^[a-z0-9-]+$/.test(data.slug)) {
      toast.error('Slug must be lowercase letters, numbers, and hyphens.'); return;
    }
    const result = await createCategory({
      name: data.name.trim(), slug: data.slug.trim(),
      description: data.description?.trim() || undefined,
      iconName: data.iconName?.trim() || undefined,
      sortOrder: data.sortOrder ? parseInt(data.sortOrder, 10) : 0,
      isActive: true,
    });
    if (result.success) { toast.success('Category created.'); reset(); setShowForm(false); router.refresh(); }
    else toast.error(result.error);
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete "${name}"?`)) return;
    setDeleting(id);
    const result = await deleteCategory(id);
    if (result.success) { toast.success('Category deleted.'); router.refresh(); } else toast.error(result.error);
    setDeleting(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-white">Categories</h1><p className="text-slate-400 text-sm mt-0.5">{categories.length} categories</p></div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"><Plus size={15} /> New category</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="bg-slate-800 rounded-2xl border border-slate-700 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white">Add category</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Name *</label>
              <input {...register('name')} placeholder="Web & Software" className={inputCls} />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Slug *</label>
              <input {...register('slug')} placeholder="web-software" className={inputCls} />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Icon name</label>
              <input {...register('iconName')} placeholder="Globe" className={inputCls} />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Sort order</label>
              <input {...register('sortOrder')} type="number" placeholder="0" className={inputCls} />
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Description</label>
            <input {...register('description')} placeholder="Optional description" className={inputCls} />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl text-sm text-slate-400 border border-slate-700 hover:bg-slate-700 transition-colors">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold disabled:opacity-50 transition-colors">
              {isSubmitting && <Loader2 size={13} className="animate-spin" />} Create
            </button>
          </div>
        </form>
      )}

      <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700">
              {['Name', 'Slug', 'Services', 'Status', ''].map((h) => (
                <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            {categories.map((cat) => (
              <tr key={cat.id} className="hover:bg-slate-700/20 group">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-blue-600/20 flex items-center justify-center"><Tag size={13} className="text-blue-400" /></div>
                    <span className="font-medium text-slate-200">{cat.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-slate-500 font-mono text-xs">{cat.slug}</td>
                <td className="px-5 py-3.5 text-slate-400">{cat._count.services}</td>
                <td className="px-5 py-3.5">
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${cat.isActive ? 'bg-green-600/20 text-green-400' : 'bg-slate-700 text-slate-500'}`}>
                    {cat.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <button onClick={() => handleDelete(cat.id, cat.name)} disabled={deleting === cat.id || cat._count.services > 0}
                    className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 disabled:opacity-20 transition-opacity">
                    {deleting === cat.id ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />} Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
