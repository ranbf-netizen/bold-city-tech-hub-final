import Link from 'next/link';
import { Mail, ArrowLeft } from 'lucide-react';

export default function VerifyEmailPage() {
  return (
    <div className="glass rounded-2xl p-8 border border-white/10 text-center">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center mx-auto mb-5">
        <Mail size={28} className="text-white" />
      </div>

      <h1 className="text-2xl font-bold text-white mb-2">Check your email</h1>
      <p className="text-slate-400 text-sm leading-relaxed mb-6">
        We&apos;ve sent a verification link to your email address.
        Click the link to verify your account and get started.
      </p>

      <div className="bg-white/5 rounded-xl p-4 mb-6 text-left space-y-2">
        <p className="text-xs text-slate-400">
          <span className="text-slate-300 font-medium">Didn&apos;t get the email?</span>{' '}
          Check your spam folder, or make sure you entered the right email address.
        </p>
      </div>

      <Link
        href="/login"
        className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition-colors"
      >
        <ArrowLeft size={14} />
        Back to sign in
      </Link>
    </div>
  );
}
