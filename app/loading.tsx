export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 animate-pulse" />
        <p className="text-slate-400 text-sm">Loading…</p>
      </div>
    </div>
  );
}
