'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2, Save } from 'lucide-react';
import { updateProfile } from '@/lib/actions/auth';
import { UpdateProfileSchema, type UpdateProfileInput } from '@/lib/validations/auth';

interface ProfileFormProps {
  defaultValues: Partial<UpdateProfileInput>;
}

const Field = ({
  label, error, children, required,
}: {
  label: string; error?: string; children: React.ReactNode; required?: boolean;
}) => (
  <div>
    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
      {label}{required && <span className="text-red-500 ml-1">*</span>}
    </label>
    {children}
    {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
  </div>
);

const inputCls = "w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors";

export function ProfileForm({ defaultValues }: ProfileFormProps) {
  const [isPending, setIsPending] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(UpdateProfileSchema),
    defaultValues,
  });

  async function onSubmit(data: UpdateProfileInput) {
    setIsPending(true);
    try {
      const result = await updateProfile(data);
      if (result.success) {
        toast.success('Profile updated successfully.');
      } else {
        toast.error(result.error);
      }
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="First name" error={errors.firstName?.message} required>
          <input {...register('firstName')} placeholder="John" className={inputCls} />
        </Field>
        <Field label="Last name" error={errors.lastName?.message} required>
          <input {...register('lastName')} placeholder="Doe" className={inputCls} />
        </Field>
      </div>

      <Field label="Phone number" error={errors.phone?.message}>
        <input {...register('phone')} type="tel" placeholder="+233 20 000 0000" className={inputCls} />
      </Field>

      <Field label="Address" error={errors.address?.message}>
        <input {...register('address')} placeholder="Your street address" className={inputCls} />
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="City" error={errors.city?.message}>
          <input {...register('city')} placeholder="Accra" className={inputCls} />
        </Field>
        <Field label="Country" error={errors.country?.message}>
          <input {...register('country')} placeholder="Ghana" className={inputCls} />
        </Field>
      </div>

      <Field label="Bio" error={errors.bio?.message}>
        <textarea
          {...register('bio')}
          rows={3}
          placeholder="Tell us a little about yourself…"
          className={`${inputCls} resize-none`}
        />
      </Field>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={isPending || !isDirty}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm transition-colors"
        >
          {isPending ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          Save changes
        </button>
      </div>
    </form>
  );
}
