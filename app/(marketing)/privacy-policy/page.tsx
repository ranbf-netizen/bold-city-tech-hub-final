import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Privacy Policy — Bold City Tech Hub' };

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Privacy Policy</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mb-8">Last updated: January 2025</p>
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 space-y-6 prose prose-slate dark:prose-invert max-w-none">
          {[
            { title: 'Information we collect', body: 'We collect information you provide directly to us when you register for an account, place an order, or contact us for support. This includes your name, email address, and order details.' },
            { title: 'How we use your information', body: 'We use the information we collect to process your orders, communicate with you about your orders, send you service-related notifications, and improve our platform.' },
            { title: 'Information sharing', body: 'We do not sell, trade, or rent your personal information to third parties. We may share information with service providers who assist us in operating our platform, subject to confidentiality agreements.' },
            { title: 'Data security', body: 'We implement industry-standard security measures to protect your personal information. Your data is transmitted using SSL encryption and stored securely.' },
            { title: 'Cookies', body: 'We use cookies to maintain your session and improve your experience. You can control cookie settings through your browser.' },
            { title: 'Your rights', body: 'You have the right to access, correct, or delete your personal information. Contact us at hello@boldcitytechhub.com to exercise these rights.' },
            { title: 'Contact us', body: 'If you have questions about this Privacy Policy, please contact us at hello@boldcitytechhub.com.' },
          ].map((section) => (
            <div key={section.title}>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{section.title}</h2>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{section.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
