'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2, Save } from 'lucide-react';
import { createBlogPost, updateBlogPost } from '@/lib/actions/blog';
import { slugify } from '@/lib/utils';
import { z } from 'zod';

const schema = z.object({
  title: z.string().min(5).max(200),
  slug: z.string().min(3).max(200).regex(/^[a-z0-9-]+$/),
  excerpt: z.string().max(500).optional(),
  content: z.string().min(50, 'Content must be at least 50 characters'),
  coverImageUrl: z.string().url().optional().or(z.literal('')),
  tags: z.string().optional(),
  isPublished: z.boolean(),
  metaTitle: z.string().max(70).optional(),
  metaDescription: z.string().max(160).optional(),
});
type FormData = z.infer<typeof schema>;

interface BlogPostFormProps {
  postId?: string;
  defaultValues?: Partial<FormData & { tags: string }>;
}

const inputCls = 'w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500';
const labelCls = 'block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5';

export function BlogPostForm({ postId, defaultValues }: BlogPostFormProps) {
  const [isPending, setIsPending] = useState(false);
  const isEditing = !!postId;

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { isPublished: false, ...defaultValues },
  });

  const title = watch('title');

  async function onSubmit(data: FormData) {
    setIsPending(true);
    const payload = {
      ...data,
      coverImageUrl: data.coverImageUrl || null,
      tags: data.tags ? data.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
    };
    try {
      if (isEditing) {
        const result = await updateBlogPost(postId, payload);
        if (result?.success === false) { toast.error(result.error); return; }
        toast.success('Post saved.');
      } else {
        await createBlogPost(payload); // redirects
      }
    } catch { /* redirect */ } finally { setIsPending(false); }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-slate-800 rounded-2xl border border-slate-700 p-5 space-y-4">
            <div>
              <label className={labelCls}>Title *</label>
              <input {...register('title')} placeholder="Post title…" className={`${inputCls} text-base font-medium`} />
              {errors.title && <p className="mt-1 text-xs text-red-400">{errors.title.message}</p>}
            </div>
            <div>
              <label className={labelCls}>Slug *</label>
              <div className="flex gap-2">
                <input {...register('slug')} placeholder="post-slug" className={inputCls} />
                <button type="button" onClick={() => title && setValue('slug', slugify(title))}
                  className="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs whitespace-nowrap transition-colors">Auto</button>
              </div>
              {errors.slug && <p className="mt-1 text-xs text-red-400">{errors.slug.message}</p>}
            </div>
            <div>
              <label className={labelCls}>Excerpt</label>
              <textarea {...register('excerpt')} rows={2} placeholder="Short summary shown in listings…" className={`${inputCls} resize-none`} />
            </div>
            <div>
              <label className={labelCls}>Content * <span className="text-slate-600 font-normal normal-case">(Markdown supported)</span></label>
              <textarea {...register('content')} rows={16} placeholder="Write your post content…" className={`${inputCls} resize-none font-mono text-xs leading-relaxed`} />
              {errors.content && <p className="mt-1 text-xs text-red-400">{errors.content.message}</p>}
            </div>
          </div>
        </div>

        {/* Sidebar settings */}
        <div className="space-y-5">
          <div className="bg-slate-800 rounded-2xl border border-slate-700 p-5 space-y-4">
            <h2 className="text-sm font-semibold text-white">Publish</h2>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-slate-300">Published</span>
              <div className="relative">
                <input {...register('isPublished')} type="checkbox" className="sr-only peer" />
                <div className="w-10 h-5 rounded-full bg-slate-700 peer-checked:bg-blue-600 transition-colors after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-all peer-checked:after:translate-x-5" />
              </div>
            </label>
            <button type="submit" disabled={isPending}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-sm transition-colors">
              {isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              {isEditing ? 'Save changes' : 'Publish post'}
            </button>
          </div>

          <div className="bg-slate-800 rounded-2xl border border-slate-700 p-5 space-y-4">
            <h2 className="text-sm font-semibold text-white">Media & tags</h2>
            <div>
              <label className={labelCls}>Cover image URL</label>
              <input {...register('coverImageUrl')} placeholder="https://…" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Tags <span className="text-slate-600 font-normal normal-case">(comma-separated)</span></label>
              <input {...register('tags')} placeholder="tech, web, design" className={inputCls} />
            </div>
          </div>

          <div className="bg-slate-800 rounded-2xl border border-slate-700 p-5 space-y-4">
            <h2 className="text-sm font-semibold text-white">SEO</h2>
            <div>
              <label className={labelCls}>Meta title</label>
              <input {...register('metaTitle')} placeholder="Default: post title" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Meta description</label>
              <textarea {...register('metaDescription')} rows={2} placeholder="Default: excerpt" className={`${inputCls} resize-none`} />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
