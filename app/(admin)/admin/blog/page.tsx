import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DeleteBlogPostButton } from '@/components/admin/DeleteBlogPostButton';
import { formatDate } from '@/lib/utils';
import { Plus, Pencil, Eye, EyeOff } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Blog — Admin' };

export default async function AdminBlogPage() {
  await requireRole('ADMIN');

  const posts = await prisma.blogPost.findMany({
    include: { author: { include: { profile: { select: { firstName: true, lastName: true } } } } },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Blog</h1>
          <p className="text-slate-400 text-sm mt-0.5">{posts.length} posts</p>
        </div>
        <Link href="/admin/blog/new" className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors">
          <Plus size={15} /> New post
        </Link>
      </div>

      <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700">
              {['Title', 'Author', 'Status', 'Published', ''].map((h) => (
                <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            {posts.length === 0 ? (
              <tr><td colSpan={5} className="px-5 py-12 text-center text-slate-500">No posts yet</td></tr>
            ) : posts.map((post: typeof posts[0]) => (
              <tr key={post.id} className="hover:bg-slate-700/20 group">
                <td className="px-5 py-3.5">
                  <p className="font-medium text-slate-200 max-w-xs truncate">{post.title}</p>
                  <p className="text-xs text-slate-600 font-mono mt-0.5">{post.slug}</p>
                </td>
                <td className="px-5 py-3.5 text-slate-400 text-sm">
                  {post.author.profile
                    ? `${post.author.profile.firstName} ${post.author.profile.lastName}`
                    : post.author.email}
                </td>
                <td className="px-5 py-3.5">
                  <span className={`flex items-center gap-1.5 text-xs font-semibold w-fit px-2 py-1 rounded-full ${
                    post.isPublished
                      ? 'bg-green-600/20 text-green-400'
                      : 'bg-slate-700 text-slate-400'
                  }`}>
                    {post.isPublished ? <Eye size={11} /> : <EyeOff size={11} />}
                    {post.isPublished ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-slate-500 text-xs">
                  {post.publishedAt ? formatDate(post.publishedAt) : '—'}
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link href={`/admin/blog/${post.id}/edit`} className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300">
                      <Pencil size={11} /> Edit
                    </Link>
                    <DeleteBlogPostButton postId={post.id} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
