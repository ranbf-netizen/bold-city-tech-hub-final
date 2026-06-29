'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Trash2, Loader2, Percent } from 'lucide-react';
import { createCoupon, deleteCoupon, toggleCouponActive } from '@/lib/actions/admin';
import { formatCurrency, formatDate } from '@/lib/utils';

interface FormData {
  code: string; discountType: 'percentage' | 'fixed'; discountValue: string;
  minOrderValue?: string; usageLimit?: string; expiresAt?: string;
}
interface Coupon { id: string; code: string; discountType: string; discountValue: number | string; minOrderValue: number | string | null; usageLimit: number | null; usedCount: number; isActive: boolean; expiresAt: Date | null; createdAt: Date }
interface CouponsClientProps { coupons: Coupon[] }

const inputCls = 'w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500';

export function CouponsClient({ coupons }: CouponsClientProps) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<FormData>({ defaultValues: { discountType: 'percentage' } });

  async function onSubmit(data: FormData) {
    if (!data.code?.trim() || !data.discountValue) { toast.error('Code and value are required.'); return; }
    const result = await createCoupon({
      code: data.code.trim().toUpperCase(),
      discountType: data.discountType,
      discountValue: parseFloat(data.discountValue),
      minOrderValue: data.minOrderValue ? parseFloat(data.minOrderValue) : undefined,
      usageLimit: data.usageLimit ? parseInt(data.usageLimit, 10) : undefined,
      isActive: true,
      expiresAt: data.expiresAt || undefined,
    });
    if (result.success) { toast.success('Coupon created.'); reset(); setShowForm(false); router.refresh(); }
    else toast.error(result.error);
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this coupon?')) return;
    const result = await deleteCoupon(id);
    if (result.success) { toast.success('Deleted.'); router.refresh(); } else toast.error(result.error);
  }

  async function handleToggle(id: string) {
    const result = await toggleCouponActive(id);
    if (result.success) router.refresh(); else toast.error(result.error);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-white">Coupons</h1><p className="text-slate-400 text-sm mt-0.5">{coupons.length} coupons</p></div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"><Plus size={15} /> New coupon</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="bg-slate-800 rounded-2xl border border-slate-700 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white">Create coupon</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs text-slate-400 mb-1.5">Code *</label>
              <input {...register('code')} placeholder="SAVE20" className={inputCls} style={{ textTransform: 'uppercase' }} />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Type *</label>
              <select {...register('discountType')} className={inputCls}>
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed (GHS)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Value *</label>
              <input {...register('discountValue')} type="number" step="0.01" placeholder="20" className={inputCls} />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Min order (GHS)</label>
              <input {...register('minOrderValue')} type="number" step="0.01" placeholder="Optional" className={inputCls} />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Usage limit</label>
              <input {...register('usageLimit')} type="number" placeholder="Unlimited" className={inputCls} />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Expires at</label>
              <input {...register('expiresAt')} type="datetime-local" className={inputCls} />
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

      <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700">
              {['Code', 'Discount', 'Used', 'Min order', 'Expires', 'Status', ''].map((h) => (
                <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            {coupons.length === 0 ? (
              <tr><td colSpan={7} className="px-5 py-12 text-center text-slate-500">No coupons yet</td></tr>
            ) : coupons.map((c) => (
              <tr key={c.id} className="hover:bg-slate-700/20 group">
                <td className="px-5 py-3.5 font-mono text-sm font-semibold text-cyan-400">{c.code}</td>
                <td className="px-5 py-3.5 text-slate-300 font-medium">
                  <span className="flex items-center gap-1">
                    <Percent size={12} className="text-slate-500" />
                    {c.discountType === 'percentage' ? `${c.discountValue}%` : formatCurrency(Number(c.discountValue))}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-slate-400">{c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ''}</td>
                <td className="px-5 py-3.5 text-slate-500">{c.minOrderValue ? formatCurrency(Number(c.minOrderValue)) : '—'}</td>
                <td className="px-5 py-3.5 text-slate-500 text-xs">{c.expiresAt ? formatDate(c.expiresAt) : 'Never'}</td>
                <td className="px-5 py-3.5">
                  <button onClick={() => handleToggle(c.id)} className={`text-xs font-semibold px-2.5 py-1 rounded-full cursor-pointer transition-colors ${c.isActive ? 'bg-green-600/20 text-green-400 hover:bg-green-600/30' : 'bg-slate-700 text-slate-500 hover:bg-slate-600'}`}>
                    {c.isActive ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td className="px-5 py-3.5">
                  <button onClick={() => handleDelete(c.id)} className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={12} /> Delete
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
