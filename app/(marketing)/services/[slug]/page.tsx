import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getAuthUser } from '@/lib/auth';
import { OrderForm } from '@/components/marketing/OrderForm';
import { StarRating } from '@/components/marketing/StarRating';
import { ServiceCard } from '@/components/marketing/ServiceCard';
import { ServiceSchema, BreadcrumbSchema } from '@/components/shared/StructuredData';
import { formatDate, formatCurrency } from '@/lib/utils';
import { CheckCircle, Clock, ArrowLeft, Shield } from 'lucide-react';
import type { Metadata } from 'next';

interface PageProps { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await prisma.service.findUnique({ where: { slug }, select: { name: true, shortDescription: true, metaTitle: true, metaDescription: true } });
  if (!service) return { title: 'Service Not Found' };
  return {
    title: service.metaTitle ?? `${service.name} — Bold City Tech Hub`,
    description: service.metaDescription ?? service.shortDescription,
  };
}

export async function generateStaticParams() {
  const services = await prisma.service.findMany({ where: { isActive: true }, select: { slug: true } });
  return services.map((s: typeof services[0]) => ({ slug: s.slug }));
}

export const revalidate = 3600;

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [service, user] = await Promise.all([
    prisma.service.findUnique({
      where: { slug, isActive: true },
      include: {
        category: { select: { name: true, slug: true } },
        reviews: {
          where: { isVisible: true },
          include: { user: { include: { profile: { select: { firstName: true, lastName: true, avatarUrl: true } } } } },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        _count: { select: { reviews: true, orderItems: true } },
      },
    }),
    getAuthUser(),
  ]);

  if (!service) notFound();

  const avgRating = service.reviews.length > 0
    ? service.reviews.reduce((s: number, r: typeof service.reviews[0]) => s + r.rating, 0) / service.reviews.length
    : 0;

  // Related services from same category
  const related = await prisma.service.findMany({
    where: { categoryId: service.categoryId, isActive: true, id: { not: service.id } },
    include: { category: { select: { name: true, slug: true } }, _count: { select: { reviews: true } } },
    take: 4,
  });

  const price = Number(service.price);
  const discountPrice = service.discountPrice ? Number(service.discountPrice) : null;

  // Parse description into paragraphs
  const paragraphs = service.description.split('\n').filter(Boolean);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
      <ServiceSchema
        name={service.name}
        description={service.shortDescription}
        price={price}
        url={`/services/${service.slug}`}
      />
      <BreadcrumbSchema items={[
        { name: 'Home', url: '/' },
        { name: 'Services', url: '/services' },
        { name: service.category.name, url: `/services?category=${service.category.slug}` },
        { name: service.name, url: `/services/${service.slug}` },
      ]} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-6">
          <Link href="/services" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center gap-1">
            <ArrowLeft size={13} /> Services
          </Link>
          <span>/</span>
          <Link href={`/services?category=${service.category.slug}`} className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
            {service.category.name}
          </Link>
          <span>/</span>
          <span className="text-slate-700 dark:text-slate-300 font-medium truncate">{service.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hero */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              {service.thumbnailUrl && (
                <div className="h-56 overflow-hidden">
                  <img src={service.thumbnailUrl} alt={service.name} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-6">
                <div className="flex items-center gap-2 flex-wrap mb-3">
                  <Link href={`/services?category=${service.category.slug}`}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 px-2.5 py-1 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900 transition-colors">
                    {service.category.name}
                  </Link>
                  {service.isFeatured && (
                    <span className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950 px-2.5 py-1 rounded-full">Featured</span>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">{service.name}</h1>
                <p className="text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">{service.shortDescription}</p>

                {/* Stats row */}
                <div className="flex items-center gap-5 mt-4 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <Clock size={14} className="text-slate-400" />
                    <span className="text-sm text-slate-600 dark:text-slate-400">{service.deliveryDays} day delivery</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Shield size={14} className="text-slate-400" />
                    <span className="text-sm text-slate-600 dark:text-slate-400">Satisfaction guaranteed</span>
                  </div>
                  {service._count.reviews > 0 && (
                    <div className="flex items-center gap-1.5">
                      <StarRating rating={avgRating} size={13} />
                      <span className="text-sm text-slate-600 dark:text-slate-400">{avgRating.toFixed(1)} ({service._count.reviews})</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">About this service</h2>
              <div className="prose prose-slate dark:prose-invert max-w-none text-sm leading-relaxed space-y-3">
                {paragraphs.map((p: string, i: number) => (
                  <p key={i} className="text-slate-600 dark:text-slate-400">{p}</p>
                ))}
              </div>
            </div>

            {/* What's included */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">What&apos;s included</h2>
              <div className="space-y-2">
                {[
                  'Professional delivery within the stated timeframe',
                  'Direct communication via support tickets',
                  `${service.requiresFiles ? 'File submission and review process' : 'Digital delivery to your dashboard'}`,
                  'Download completed work from your dashboard',
                  'Post-delivery support if needed',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2.5">
                    <CheckCircle size={15} className="text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-slate-600 dark:text-slate-400">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Reviews */}
            {service.reviews.length > 0 && (
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Reviews ({service._count.reviews})
                  </h2>
                  <div className="flex items-center gap-2">
                    <StarRating rating={avgRating} />
                    <span className="font-bold text-slate-900 dark:text-white">{avgRating.toFixed(1)}</span>
                  </div>
                </div>
                <div className="space-y-5">
                  {service.reviews.map((review: typeof service.reviews[0]) => (
                    <div key={review.id} className="flex gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center flex-shrink-0 text-white text-xs font-bold">
                        {review.user.profile
                          ? `${review.user.profile.firstName[0]}${review.user.profile.lastName[0]}`
                          : '?'}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-slate-900 dark:text-white text-sm">
                            {review.user.profile
                              ? `${review.user.profile.firstName} ${review.user.profile.lastName}`
                              : 'Customer'}
                          </span>
                          <StarRating rating={review.rating} size={12} />
                          <span className="text-xs text-slate-400">{formatDate(review.createdAt)}</span>
                        </div>
                        {review.comment && (
                          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">{review.comment}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar: order form */}
          <div>
            <OrderForm
              service={{ id: service.id, name: service.name, price, discountPrice, deliveryDays: service.deliveryDays, requiresFiles: service.requiresFiles }}
              isLoggedIn={!!user}
            />
          </div>
        </div>

        {/* Related services */}
        {related.length > 0 && (
          <div className="mt-14">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-5">More in {service.category.name}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {related.map((s: typeof related[0]) => (
                <ServiceCard
                  key={s.id}
                  service={{ ...s, price: Number(s.price), discountPrice: s.discountPrice ? Number(s.discountPrice) : null }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
