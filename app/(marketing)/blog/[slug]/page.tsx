import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { formatDate } from '@/lib/utils';
import { ArrowLeft, Calendar, User, Tag } from 'lucide-react';
import type { Metadata } from 'next';

interface PageProps { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug }, select: { title: true, excerpt: true, metaTitle: true, metaDescription: true, coverImageUrl: true } });
  if (!post) return { title: 'Post Not Found' };
  return {
    title: post.metaTitle ?? `${post.title} — Bold City Tech Hub Blog`,
    description: post.metaDescription ?? post.excerpt ?? undefined,
    openGraph: post.coverImageUrl ? { images: [{ url: post.coverImageUrl }] } : undefined,
  };
}

export async function generateStaticParams() {
  const posts = await prisma.blogPost.findMany({ where: { isPublished: true }, select: { slug: true } });
  return posts.map((p: typeof posts[0]) => ({ slug: p.slug }));
}

export const revalidate = 3600;

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;

  const post = await prisma.blogPost.findUnique({
    where: { slug, isPublished: true },
    include: { author: { include: { profile: { select: { firstName: true, lastName: true, avatarUrl: true } } } } },
  });

  if (!post) notFound();

  // Related posts
  const related = await prisma.blogPost.findMany({
    where: { isPublished: true, id: { not: post.id } },
    orderBy: { publishedAt: 'desc' },
    take: 3,
  });

  const paragraphs = post.content.split('\n').filter(Boolean);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back */}
        <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors mb-6">
          <ArrowLeft size={14} /> Back to blog
        </Link>

        {/* Article */}
        <article>
          {/* Header */}
          <header className="mb-8">
            {post.tags.length > 0 && (
              <div className="flex gap-2 mb-4">
                {post.tags.map((tag: string) => (
                  <span key={tag} className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                    <Tag size={10} />{tag}
                  </span>
                ))}
              </div>
            )}
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
              {post.title}
            </h1>
            {post.excerpt && (
              <p className="text-lg text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">{post.excerpt}</p>
            )}
            <div className="flex items-center gap-4 mt-5 text-sm text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">
                  {post.author.profile?.firstName?.[0] ?? '?'}
                </div>
                <span>
                  {post.author.profile
                    ? `${post.author.profile.firstName} ${post.author.profile.lastName}`
                    : post.author.email}
                </span>
              </div>
              {post.publishedAt && (
                <span className="flex items-center gap-1.5">
                  <Calendar size={13} />{formatDate(post.publishedAt)}
                </span>
              )}
            </div>
          </header>

          {/* Cover image */}
          {post.coverImageUrl && (
            <div className="mb-8 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700">
              <img src={post.coverImageUrl} alt={post.title} className="w-full h-72 object-cover" />
            </div>
          )}

          {/* Content */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 sm:p-10">
            <div className="max-w-prose space-y-5 text-slate-700 dark:text-slate-300 leading-relaxed">
              {paragraphs.map((para: string, i: number) => {
                // Basic markdown-like rendering
                if (para.startsWith('## ')) {
                  return <h2 key={i} className="text-xl font-bold text-slate-900 dark:text-white mt-6 mb-2">{para.slice(3)}</h2>;
                }
                if (para.startsWith('### ')) {
                  return <h3 key={i} className="text-lg font-semibold text-slate-900 dark:text-white mt-4 mb-1">{para.slice(4)}</h3>;
                }
                if (para.startsWith('- ')) {
                  return <li key={i} className="ml-4 text-slate-600 dark:text-slate-400">{para.slice(2)}</li>;
                }
                return <p key={i}>{para}</p>;
              })}
            </div>
          </div>
        </article>

        {/* Author card */}
        <div className="mt-8 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white text-xl font-extrabold flex-shrink-0">
            {post.author.profile?.firstName?.[0] ?? '?'}
          </div>
          <div>
            <p className="font-bold text-slate-900 dark:text-white">
              {post.author.profile
                ? `${post.author.profile.firstName} ${post.author.profile.lastName}`
                : post.author.email}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Bold City Tech Hub Team</p>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-5">More articles</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {related.map((p: typeof related[0]) => (
                <Link key={p.id} href={`/blog/${p.slug}`} className="group bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 p-4 transition-all hover:shadow-md">
                  <h3 className="font-semibold text-slate-900 dark:text-white text-sm group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">{p.title}</h3>
                  {p.publishedAt && <p className="text-xs text-slate-400 mt-2">{formatDate(p.publishedAt)}</p>}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
