import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { formatDate } from '@/lib/utils';
import { ArrowRight, BookOpen } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Blog — Bold City Tech Hub',
  description: 'Tech tips, digital service guides, and updates from Bold City Tech Hub.',
};

export const revalidate = 1800;

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { isPublished: true },
    include: { author: { include: { profile: { select: { firstName: true, lastName: true, avatarUrl: true } } } } },
    orderBy: { publishedAt: 'desc' },
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-3">Blog</p>
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">Tech insights & updates</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Tips, guides, and news from our team.</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {posts.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-2">No posts yet</h3>
            <p className="text-slate-500 dark:text-slate-400">Check back soon — we&apos;re writing!</p>
          </div>
        ) : (
          <>
            {/* Featured post */}
            {posts[0] && (
              <Link
                href={`/blog/${posts[0].slug}`}
                className="group block bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-xl transition-all duration-300 overflow-hidden mb-8"
              >
                {posts[0].coverImageUrl && (
                  <div className="h-64 overflow-hidden">
                    <img src={posts[0].coverImageUrl} alt={posts[0].title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                )}
                <div className="p-7">
                  {posts[0].tags.length > 0 && (
                    <div className="flex gap-2 mb-3">
                      {posts[0].tags.slice(0, 3).map((tag: string) => (
                        <span key={tag} className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">{tag}</span>
                      ))}
                    </div>
                  )}
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{posts[0].title}</h2>
                  {posts[0].excerpt && (
                    <p className="text-slate-500 dark:text-slate-400 mt-2 leading-relaxed line-clamp-2">{posts[0].excerpt}</p>
                  )}
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">
                        {posts[0].author.profile?.firstName?.[0] ?? '?'}
                      </div>
                      <span className="text-sm text-slate-500 dark:text-slate-400">
                        {posts[0].author.profile
                          ? `${posts[0].author.profile.firstName} ${posts[0].author.profile.lastName}`
                          : posts[0].author.email}
                        {posts[0].publishedAt && ` · ${formatDate(posts[0].publishedAt)}`}
                      </span>
                    </div>
                    <span className="flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400">
                      Read more <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </div>
              </Link>
            )}

            {/* Rest of posts */}
            {posts.length > 1 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {posts.slice(1).map((post: typeof posts[0]) => (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="group flex flex-col bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-md transition-all duration-200 overflow-hidden"
                  >
                    {post.coverImageUrl && (
                      <div className="h-40 overflow-hidden">
                        <img src={post.coverImageUrl} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      </div>
                    )}
                    <div className="p-5 flex flex-col flex-1">
                      {post.tags.length > 0 && (
                        <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 mb-2">{post.tags[0]}</span>
                      )}
                      <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 flex-1">{post.title}</h3>
                      {post.excerpt && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">{post.excerpt}</p>
                      )}
                      <p className="text-xs text-slate-400 mt-3">
                        {post.publishedAt ? formatDate(post.publishedAt) : ''}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
