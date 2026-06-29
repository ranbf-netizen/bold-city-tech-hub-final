'use server';

import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

type ActionResult<T = undefined> =
  | { success: true; data?: T }
  | { success: false; error: string };

const BlogPostSchema = z.object({
  title: z.string().min(5).max(200),
  slug: z.string().min(3).max(200).regex(/^[a-z0-9-]+$/),
  excerpt: z.string().max(500).optional().nullable(),
  content: z.string().min(50, 'Content must be at least 50 characters'),
  coverImageUrl: z.string().url().optional().nullable(),
  tags: z.array(z.string()).default([]),
  isPublished: z.boolean().default(false),
  metaTitle: z.string().max(70).optional().nullable(),
  metaDescription: z.string().max(160).optional().nullable(),
});

export async function createBlogPost(input: unknown): Promise<ActionResult<{ postId: string }>> {
  const user = await requireRole('ADMIN');

  const parsed = BlogPostSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const existing = await prisma.blogPost.findUnique({ where: { slug: parsed.data.slug } });
  if (existing) return { success: false, error: 'A post with this slug already exists.' };

  const post = await prisma.blogPost.create({
    data: {
      ...parsed.data,
      authorId: user.id,
      publishedAt: parsed.data.isPublished ? new Date() : null,
    },
  });

  revalidatePath('/admin/blog');
  revalidatePath('/blog');
  redirect(`/admin/blog/${post.id}/edit`);
}

export async function updateBlogPost(postId: string, input: unknown): Promise<ActionResult> {
  await requireRole('ADMIN');

  const parsed = BlogPostSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const existing = await prisma.blogPost.findUnique({ where: { id: postId }, select: { isPublished: true, publishedAt: true } });
  if (!existing) return { success: false, error: 'Post not found.' };

  await prisma.blogPost.update({
    where: { id: postId },
    data: {
      ...parsed.data,
      publishedAt: parsed.data.isPublished && !existing.publishedAt ? new Date() : existing.publishedAt,
    },
  });

  revalidatePath('/admin/blog');
  revalidatePath(`/blog/${parsed.data.slug}`);
  return { success: true };
}

export async function deleteBlogPost(postId: string): Promise<ActionResult> {
  await requireRole('ADMIN');
  await prisma.blogPost.delete({ where: { id: postId } });
  revalidatePath('/admin/blog');
  revalidatePath('/blog');
  return { success: true };
}
