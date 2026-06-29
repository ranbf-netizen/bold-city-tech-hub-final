'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Loader2, Save, RefreshCw } from 'lucide-react';
import { createService, updateService } from '@/lib/actions/services';
import { slugify } from '@/lib/utils';

// All fields as strings from the form — parsed before calling server action
interface FormData {
  categoryId: string; name: string; slug: string;
  shortDescription: string; description: string;
  price: string; discountPrice?: string; deliveryDays: string;
  thumbnailUrl?: string; metaTitle?: string; metaDescription?: string;
  isActive?: boolean; isFeatured?: boolean; requiresFiles?: boolean;
}

interface ServiceFormProps {
  categories: { id: string; name: string }[];
  serviceId?: string;
  defaultValues?: {
    categoryId?: string; name?: string; slug?: string;
    shortDescription?: string; description?: string;
    price?: number; discountPrice?: number;
    deliveryDays?: number; thumbnailUrl?: string;
    isActive?: boolean; isFeatured?: boolean; requiresFiles?: boolean;
    metaTitle?: string; metaDescription?: string;
  };
}

const inputCls = 'w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors';
const labelCls = 'block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5';

export function ServiceForm({ categories, serviceId, defaultValues }: ServiceFormProps) {
  const [isPending, setIsPending] = useState(false);
  const isEditing = !!serviceId;

  const { register, handleSubmit, setValue, watch } = useForm<FormData>({
    defaultValues: {
      isActive: defaultValues?.isActive ?? true,
      isFeatured: defaultValues?.isFeatured ?? false,
      requiresFiles: defaultValues?.requiresFiles ?? false,
      categoryId: defaultValues?.categoryId ?? '',
      name: defaultValues?.name ?? '',
      slug: defaultValues?.slug ?? '',
      shortDescription: defaultValues?.shortDescription ?? '',
      description: defaultValues?.description ?? '',
      deliveryDays: defaultValues?.deliveryDays != null ? String(defaultValues.deliveryDays) : '3',
      thumbnailUrl: defaultValues?.thumbnailUrl ?? '',
      metaTitle: defaultValues?.metaTitle ?? '',
      metaDescription: defaultValues?.metaDescription ?? '',
      price: defaultValues?.price != null ? String(defaultValues.price) : '',
      discountPrice: defaultValues?.discountPrice != null ? String(defaultValues.discountPrice) : '',
    },
  });

  const nameValue = watch('name');

  function autoSlug() {
    if (nameValue) setValue('slug', slugify(nameValue));
  }

  async function onSubmit(data: FormData) {
    if (!data.categoryId) { toast.error('Please select a category.'); return; }
    if (!data.name?.trim()) { toast.error('Service name is required.'); return; }
    if (!data.slug?.trim() || !/^[a-z0-9-]+$/.test(data.slug)) {
      toast.error('Slug must be lowercase letters, numbers, and hyphens.'); return;
    }
    if (!data.price || parseFloat(data.price) <= 0) { toast.error('Price must be a positive number.'); return; }

    const payload = {
      categoryId: data.categoryId,
      name: data.name.trim(),
      slug: data.slug.trim(),
      shortDescription: data.shortDescription?.trim() ?? '',
      description: data.description?.trim() ?? '',
      price: parseFloat(data.price),
      discountPrice: data.discountPrice ? parseFloat(data.discountPrice) : null,
      deliveryDays: parseInt(data.deliveryDays ?? '3', 10),
      thumbnailUrl: data.thumbnailUrl?.trim() || null,
      isActive: data.isActive ?? true,
      isFeatured: data.isFeatured ?? false,
      requiresFiles: data.requiresFiles ?? false,
      metaTitle: data.metaTitle?.trim() || null,
      metaDescription: data.metaDescription?.trim() || null,
    };

    setIsPending(true);
    try {
      if (isEditing) {
        const result = await updateService(serviceId, payload);
        if (result && !result.success) { toast.error(result.error); return; }
        toast.success('Service updated.');
      } else {
        await createService(payload);
      }
    } catch {
      // redirect throws — expected on create
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit as Parameters<typeof handleSubmit>[0])} className="space-y-6">
      <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6 space-y-5">
        <h2 className="text-sm font-semibold text-white">Basic information</h2>
        <div>
          <label className={labelCls}>Category *</label>
          <select {...register('categoryId')} className={inputCls}>
            <option value="">Select a category…</option>
            {categories.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Service name *</label>
          <input {...register('name')} placeholder="e.g. Website Development" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Slug *</label>
          <div className="flex gap-2">
            <input {...register('slug')} placeholder="website-development" className={inputCls} />
            <button type="button" onClick={autoSlug} className="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs font-medium transition-colors flex items-center gap-1.5 flex-shrink-0">
              <RefreshCw size={12} /> Auto
            </button>
          </div>
        </div>
        <div>
          <label className={labelCls}>Short description * <span className="text-slate-600 font-normal normal-case">(shown in cards)</span></label>
          <textarea {...register('shortDescription')} rows={2} placeholder="Brief one-liner…" className={`${inputCls} resize-none`} />
        </div>
        <div>
          <label className={labelCls}>Full description *</label>
          <textarea {...register('description')} rows={5} placeholder="Detailed description…" className={`${inputCls} resize-none`} />
        </div>
      </div>

      <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6 space-y-5">
        <h2 className="text-sm font-semibold text-white">Pricing & delivery</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>Price (GHS) *</label>
            <input {...register('price')} type="number" step="0.01" min="0" placeholder="0.00" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Discount price (GHS)</label>
            <input {...register('discountPrice')} type="number" step="0.01" min="0" placeholder="Optional" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Delivery days *</label>
            <input {...register('deliveryDays')} type="number" min="1" placeholder="3" className={inputCls} />
          </div>
        </div>
      </div>

      <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6 space-y-5">
        <h2 className="text-sm font-semibold text-white">Media</h2>
        <div>
          <label className={labelCls}>Thumbnail URL</label>
          <input {...register('thumbnailUrl')} placeholder="https://…" className={inputCls} />
        </div>
      </div>

      <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6 space-y-4">
        <h2 className="text-sm font-semibold text-white mb-1">Settings</h2>
        {[
          { name: 'isActive' as const, label: 'Active', desc: 'Visible in the marketplace' },
          { name: 'isFeatured' as const, label: 'Featured', desc: 'Shown in featured section on homepage' },
          { name: 'requiresFiles' as const, label: 'Requires files', desc: 'Customer must upload files with order' },
        ].map((toggle) => (
          <label key={toggle.name} className="flex items-center justify-between cursor-pointer group">
            <div>
              <p className="text-sm font-medium text-slate-200">{toggle.label}</p>
              <p className="text-xs text-slate-500">{toggle.desc}</p>
            </div>
            <div className="relative">
              <input {...register(toggle.name)} type="checkbox" className="sr-only peer" />
              <div className="w-10 h-5 rounded-full bg-slate-700 peer-checked:bg-blue-600 transition-colors after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-all peer-checked:after:translate-x-5" />
            </div>
          </label>
        ))}
      </div>

      <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6 space-y-4">
        <h2 className="text-sm font-semibold text-white">SEO</h2>
        <div>
          <label className={labelCls}>Meta title <span className="text-slate-600 font-normal normal-case">(max 70 chars)</span></label>
          <input {...register('metaTitle')} placeholder="Optional — defaults to service name" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Meta description <span className="text-slate-600 font-normal normal-case">(max 160 chars)</span></label>
          <textarea {...register('metaDescription')} rows={2} placeholder="Optional — defaults to short description" className={`${inputCls} resize-none`} />
        </div>
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={isPending} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-sm transition-colors">
          {isPending ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          {isEditing ? 'Save changes' : 'Create service'}
        </button>
      </div>
    </form>
  );
}
