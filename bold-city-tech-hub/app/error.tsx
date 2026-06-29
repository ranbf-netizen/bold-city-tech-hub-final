'use client';

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-center px-4">
      <div className="text-5xl mb-4">⚠️</div>
      <h1 className="text-2xl font-bold text-white mb-3">Something went wrong</h1>
      <p className="text-slate-400 mb-8 max-w-md text-sm">
        {error.message || 'An unexpected error occurred. Our team has been notified.'}
      </p>
      <button
        onClick={reset}
        className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors"
      >
        Try again
      </button>
    </div>
  );
}
