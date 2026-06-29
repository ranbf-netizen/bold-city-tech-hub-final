'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorBoundary({ error, reset }: ErrorBoundaryProps) {
  useEffect(() => {
    // Log to monitoring service in production
    console.error('Error boundary caught:', error);
  }, [error]);

  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center px-4 py-16 text-center">
      <div className="w-14 h-14 rounded-2xl bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 flex items-center justify-center mb-5">
        <AlertTriangle size={24} className="text-red-500" />
      </div>
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
        Something went wrong
      </h2>
      <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mb-6 leading-relaxed">
        {error.message?.includes('fetch') || error.message?.includes('network')
          ? 'A network error occurred. Check your connection and try again.'
          : 'An unexpected error occurred. Our team has been notified.'}
      </p>
      <div className="flex items-center gap-3">
        <button
          onClick={reset}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors"
        >
          <RefreshCw size={14} /> Try again
        </button>
        <Link
          href="/"
          className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-medium text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          Go home
        </Link>
      </div>
      {process.env.NODE_ENV === 'development' && error.digest && (
        <p className="mt-4 text-xs text-slate-400 font-mono">Digest: {error.digest}</p>
      )}
    </div>
  );
}
