import Link from 'next/link';
import { CheckCircle, Globe, Users, Zap, Shield } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About — Bold City Tech Hub',
  description: 'Learn about Bold City Tech Hub — your trusted partner for digital services.',
};

const values = [
  { icon: Zap, title: 'Speed', desc: 'Fast turnaround without compromising quality. We respect your time.' },
  { icon: Shield, title: 'Trust', desc: 'Transparent pricing, honest timelines, and work we stand behind.' },
  { icon: Globe, title: 'Accessibility', desc: 'Premium digital services made accessible to businesses of all sizes.' },
  { icon: Users, title: 'Partnership', desc: 'We treat every client as a long-term partner, not a one-time sale.' },
];

const stats = [
  { value: '500+', label: 'Orders delivered' },
  { value: '21+', label: 'Services available' },
  { value: '100%', label: 'Online & trackable' },
  { value: '24h', label: 'Avg first response' },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
      {/* Hero */}
      <div style={{ background: 'var(--gradient-hero)' }} className="relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)', backgroundSize: '48px 48px' }} />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-white">
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-300 mb-4">About us</p>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Your one-stop digital solutions hub
          </h1>
          <p className="mt-5 text-lg text-white/75 max-w-2xl mx-auto leading-relaxed">
            Bold City Tech Hub makes professional digital services accessible, affordable, and trackable — all from a single platform.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl font-extrabold text-slate-900 dark:text-white">{stat.value}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
        {/* Story */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-3">Our story</p>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-5">Built to make digital services simple</h2>
            <div className="space-y-4 text-slate-600 dark:text-slate-400 leading-relaxed">
              <p>
                Bold City Tech Hub was founded with a single mission: make professional technology services accessible to everyone — from individuals to growing businesses.
              </p>
              <p>
                We noticed that getting a good website built, or a logo designed, or a streaming subscription set up often meant navigating confusing freelancer platforms, unclear pricing, and zero visibility into what was happening.
              </p>
              <p>
                So we built something better. A marketplace where you browse, order, pay, and track — all in one place. No phone calls, no negotiating, no waiting to hear back.
              </p>
            </div>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950 rounded-2xl p-8 border border-blue-100 dark:border-blue-900">
            <div className="space-y-4">
              {[
                'Founded to simplify digital service delivery',
                'Platform built for transparency and speed',
                'Customer dashboard for real-time order tracking',
                'Growing catalogue of 21+ services',
                'Serving clients across Ghana and beyond',
              ].map((point) => (
                <div key={point} className="flex items-start gap-3">
                  <CheckCircle size={16} className="text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-slate-700 dark:text-slate-300">{point}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Values */}
        <div>
          <div className="text-center mb-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-3">What we stand for</p>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Our values</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {values.map((v) => (
              <div key={v.title} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center mb-4">
                  <v.icon size={20} className="text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-2">{v.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-10">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Ready to get started?</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6">Browse our services or get in touch — we&apos;re happy to help.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/services" className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition-colors">Browse services</Link>
            <Link href="/contact" className="px-6 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">Contact us</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
