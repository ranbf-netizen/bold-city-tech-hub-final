import { notFound } from 'next/navigation';
import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { BlogPostForm } from '@/components/admin/BlogPostForm';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';

interface PageProps { params: Promise<{ id: string }> }
export const metadata: Metadata = { title: 'Edit Post — Admin' };

export default async function EditBlogPostPage({ params }: PageProps) {
  await requireRole('ADMIN');
  const { id } = await params;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();

  return (
    <div className="space-y-6">
      <Link href="/admin/blog" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors"><ArrowLeft size={14} /> Blog</Link>
      <div><h1 className="text-2xl font-bold text-white">Edit post</h1><p className="text-slate-400 text-sm font-mono mt-0.5">{post.slug}</p></div>
      <BlogPostForm postId={post.id} defaultValues={{
        title: post.title, slug: post.slug, excerpt: post.excerpt ?? undefined,
        content: post.content, coverImageUrl: post.coverImageUrl ?? undefined,
        tags: post.tags.join(', '), isPublished: post.isPublished,
        metaTitle: post.metaTitle ?? undefined, metaDescription: post.metaDescription ?? undefined,
      }} />
    </div>
  );
}
