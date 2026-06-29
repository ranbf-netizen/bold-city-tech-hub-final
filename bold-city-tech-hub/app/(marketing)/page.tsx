import Link from 'next/link';
import { ArrowRight, Globe, Palette, Bot, Smartphone, Shield, Zap, CheckCircle } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Bold City Tech Hub — Your One-Stop Digital Solutions Hub',
  description: 'Professional digital services including website development, graphic design, AI solutions, and more. Order online and track your project in real time.',
};

const services = [
  { icon: Globe, name: 'Website Development', description: 'Professional websites, school management systems, and custom web apps.', href: '/services' },
  { icon: Palette, name: 'Graphic Design', description: 'Logos, branding, and visual identities that make you stand out.', href: '/services' },
  { icon: Bot, name: 'AI & Productivity', description: 'AI tools and consultations to automate and scale your workflow.', href: '/services' },
  { icon: Smartphone, name: 'Digital Subscriptions', description: 'Netflix, Spotify, Apple Music, cloud storage, and more.', href: '/services' },
  { icon: Shield, name: 'VPN & eSIM', description: 'Stay secure and connected anywhere in the world.', href: '/services' },
  { icon: Zap, name: 'Social Media', description: 'Management, accounts, and growth solutions for your brand.', href: '/services' },
];

const steps = [
  { step: '1', title: 'Browse & choose', description: 'Find the service you need from our marketplace.' },
  { step: '2', title: 'Place your order', description: 'Fill in your requirements and submit your order in minutes.' },
  { step: '3', title: 'Track progress', description: 'Watch your order move through every stage in real time.' },
  { step: '4', title: 'Download & enjoy', description: 'Receive your completed work and download it directly.' },
];

export default function HomePage() {
  return (
    <div className="overflow-x-hidden">
      {/* ─── Hero ─────────────────────────────────── */}
      <section className="relative min-h-[92vh] flex items-center" style={{ background: 'var(--gradient-hero)' }}>
        {/* Subtle grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        {/* Glow orbs */}
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/4 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 text-center">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/20 bg-white/10 backdrop-blur-sm mb-8">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-xs font-semibold text-white/90 uppercase tracking-widest">
              Now accepting orders
            </span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.05] max-w-4xl mx-auto">
            Your one-stop{' '}
            <span className="relative">
              <span className="relative z-10" style={{
                background: 'linear-gradient(135deg, #67E8F9, #06B6D4)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>
                digital
              </span>
            </span>
            {' '}solutions hub
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-white/70 max-w-2xl mx-auto leading-relaxed">
            Professional technology services — ordered online, tracked in real time,
            delivered to your dashboard. No calls, no delays.
          </p>

          {/* CTAs */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/services"
              className="group flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white text-blue-700 font-bold text-sm hover:bg-blue-50 transition-all duration-150 hover:shadow-xl hover:shadow-white/20 hover:scale-[1.02]"
            >
              Browse services
              <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <Link
              href="/register"
              className="flex items-center gap-2 px-7 py-3.5 rounded-xl border border-white/25 bg-white/10 backdrop-blur-sm text-white font-semibold text-sm hover:bg-white/20 transition-all duration-150"
            >
              Create free account
            </Link>
          </div>

          {/* Trust stats */}
          <div className="mt-16 flex flex-wrap justify-center gap-8 sm:gap-12">
            {[
              { value: '500+', label: 'Orders delivered' },
              { value: '21+', label: 'Services available' },
              { value: '100%', label: 'Online & trackable' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-extrabold text-white">{stat.value}</div>
                <div className="text-xs text-white/50 mt-1 uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Services Grid ───────────────────────── */}
      <section className="py-20 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-3">
              What we offer
            </p>
            <h2 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
              Everything your business needs
            </h2>
            <p className="mt-4 text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
              From websites to subscriptions — find, order, and track every digital service in one place.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {services.map((service) => (
              <Link
                key={service.name}
                href={service.href}
                className="group p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-lg hover:shadow-blue-600/5 transition-all duration-200"
              >
                <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center mb-4 group-hover:bg-blue-100 dark:group-hover:bg-blue-900 transition-colors">
                  <service.icon size={22} className="text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1.5">
                  {service.name}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {service.description}
                </p>
                <div className="mt-4 flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400">
                  Explore <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-all hover:shadow-lg hover:shadow-blue-600/25"
            >
              View all 21 services <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── How it works ────────────────────────── */}
      <section className="py-20 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-3">
              Simple process
            </p>
            <h2 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
              From order to delivery — in 4 steps
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div key={s.step} className="relative text-center">
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-7 left-[60%] w-full h-px bg-gradient-to-r from-blue-300 to-transparent dark:from-blue-800" />
                )}
                <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center mx-auto mb-4 text-white text-lg font-bold shadow-lg shadow-blue-600/25">
                  {s.step}
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-2">{s.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Banner ──────────────────────────── */}
      <section className="py-20" style={{ background: 'var(--gradient-hero)' }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-extrabold text-white tracking-tight mb-4">
            Ready to get started?
          </h2>
          <p className="text-white/70 mb-8 text-lg">
            Create a free account and place your first order in minutes.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="px-8 py-3.5 rounded-xl bg-white text-blue-700 font-bold text-sm hover:bg-blue-50 transition-all hover:shadow-xl hover:scale-[1.02]"
            >
              Create free account
            </Link>
            <Link
              href="/services"
              className="px-8 py-3.5 rounded-xl border border-white/25 text-white font-semibold text-sm hover:bg-white/10 transition-all"
            >
              Browse services
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
