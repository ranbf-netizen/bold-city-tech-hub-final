import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { BlogPostForm } from '@/components/admin/BlogPostForm';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'New Post — Admin' };

export default async function NewBlogPostPage() {
  await requireRole('ADMIN');
  return (
    <div className="space-y-6">
      <Link href="/admin/blog" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors"><ArrowLeft size={14} /> Blog</Link>
      <div><h1 className="text-2xl font-bold text-white">New post</h1></div>
      <BlogPostForm />
    </div>
  );
}
