'use client';

import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Loader2, Save } from 'lucide-react';
import { updateSettings } from '@/lib/actions/admin';
import { useState } from 'react';

interface SettingsFormProps { defaultValues: Record<string, string> }

const inputCls = 'w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500';
const labelCls = 'block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5';

const SETTINGS_FIELDS = [
  { group: 'General', fields: [
    { key: 'site_name', label: 'Site name', placeholder: 'Bold City Tech Hub' },
    { key: 'site_tagline', label: 'Tagline', placeholder: 'Your One-Stop Digital Solutions Hub' },
    { key: 'currency', label: 'Currency code', placeholder: 'GHS' },
  ]},
  { group: 'Contact', fields: [
    { key: 'contact_email', label: 'Contact email', placeholder: 'hello@boldcitytechhub.com' },
    { key: 'contact_phone', label: 'Contact phone', placeholder: '+233 XX XXX XXXX' },
    { key: 'contact_address', label: 'Address', placeholder: 'Your city, Ghana' },
  ]},
  { group: 'Social Media', fields: [
    { key: 'social_twitter', label: 'Twitter / X URL', placeholder: 'https://twitter.com/…' },
    { key: 'social_instagram', label: 'Instagram URL', placeholder: 'https://instagram.com/…' },
    { key: 'social_facebook', label: 'Facebook URL', placeholder: 'https://facebook.com/…' },
    { key: 'social_whatsapp', label: 'WhatsApp number', placeholder: '+233 XX XXX XXXX' },
  ]},
];

export function SettingsForm({ defaultValues }: SettingsFormProps) {
  const [isPending, setIsPending] = useState(false);
  const { register, handleSubmit, formState: { isDirty } } = useForm({ defaultValues });

  async function onSubmit(data: Record<string, string>) {
    setIsPending(true);
    try {
      const result = await updateSettings(data);
      if (result.success) toast.success('Settings saved.');
      else toast.error(result.error);
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {SETTINGS_FIELDS.map((group) => (
        <div key={group.group} className="bg-slate-800 rounded-2xl border border-slate-700 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white">{group.group}</h2>
          {group.fields.map((field) => (
            <div key={field.key}>
              <label className={labelCls}>{field.label}</label>
              <input {...register(field.key)} placeholder={field.placeholder} className={inputCls} />
            </div>
          ))}
        </div>
      ))}

      <div className="bg-slate-800 rounded-2xl border border-red-900/50 p-5">
        <h2 className="text-sm font-semibold text-white mb-4">Danger zone</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-300">Maintenance mode</p>
            <p className="text-xs text-slate-500 mt-0.5">Show a maintenance page to all visitors</p>
          </div>
          <label className="relative cursor-pointer">
            <input {...register('maintenance_mode')} type="checkbox" className="sr-only peer" />
            <div className="w-10 h-5 rounded-full bg-slate-700 peer-checked:bg-red-600 transition-colors after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-all peer-checked:after:translate-x-5" />
          </label>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending || !isDirty}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-sm transition-colors"
        >
          {isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          Save settings
        </button>
      </div>
    </form>
  );
}
