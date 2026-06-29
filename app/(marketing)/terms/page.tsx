import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Terms of Service — Bold City Tech Hub' };

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Terms of Service</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mb-8">Last updated: January 2025</p>
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 space-y-6">
          {[
            { title: 'Acceptance of terms', body: 'By accessing and using Bold City Tech Hub, you accept and agree to be bound by the terms and provisions of this agreement.' },
            { title: 'Services', body: 'Bold City Tech Hub provides digital services including but not limited to website development, graphic design, AI solutions, and digital subscriptions. Service details and pricing are listed on our platform.' },
            { title: 'Orders and payment', body: 'All orders are subject to confirmation. Payment is due upon order confirmation. We accept mobile money and bank transfers. Prices are displayed in Ghanaian Cedis (GHS).' },
            { title: 'Delivery', body: 'Delivery timelines are estimates and may vary. We will notify you of any delays. Digital deliverables will be made available for download through your dashboard.' },
            { title: 'Refunds', body: 'Refunds are available within 24 hours of ordering if work has not commenced. For digital products already delivered, refunds are not available. Contact support for disputes.' },
            { title: 'User accounts', body: 'You are responsible for maintaining the confidentiality of your account credentials. You agree to notify us immediately of any unauthorized use of your account.' },
            { title: 'Intellectual property', body: 'Upon full payment, clients receive ownership rights to custom work created specifically for them. Platform content and branding remain the property of Bold City Tech Hub.' },
            { title: 'Contact', body: 'For questions about these Terms, contact us at hello@boldcitytechhub.com.' },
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
