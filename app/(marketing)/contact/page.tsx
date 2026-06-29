import { ContactForm } from '@/components/marketing/ContactForm';
import { Mail, MessageSquare, Clock } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact — Bold City Tech Hub',
  description: 'Get in touch with Bold City Tech Hub. We respond within 24 hours.',
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-3">Contact</p>
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">Get in touch</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">We respond within 24 hours on business days.</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact info */}
          <div className="space-y-5">
            {[
              { icon: Mail, title: 'Email', value: 'hello@boldcitytechhub.com', href: 'mailto:hello@boldcitytechhub.com' },
              { icon: MessageSquare, title: 'WhatsApp', value: '+233 XX XXX XXXX', href: '#' },
              { icon: Clock, title: 'Response time', value: 'Within 24 hours', href: null },
            ].map((item) => (
              <div key={item.title} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center mb-3">
                  <item.icon size={18} className="text-blue-600 dark:text-blue-400" />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wide">{item.title}</p>
                {item.href ? (
                  <a href={item.href} className="text-sm font-semibold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors mt-0.5 block">{item.value}</a>
                ) : (
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">{item.value}</p>
                )}
              </div>
            ))}

            <div className="bg-blue-50 dark:bg-blue-950 rounded-2xl border border-blue-200 dark:border-blue-800 p-5">
              <p className="text-sm font-semibold text-blue-800 dark:text-blue-300 mb-1">Already a customer?</p>
              <p className="text-xs text-blue-600 dark:text-blue-400">
                Log in to open a support ticket for faster, tracked assistance.
              </p>
              <a href="/login" className="mt-3 inline-block text-xs font-bold text-blue-700 dark:text-blue-400 hover:underline">
                Open support ticket →
              </a>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-5">Send us a message</h2>
              <ContactForm />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
