'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Trash2, Loader2 } from 'lucide-react';
import { deleteBlogPost } from '@/lib/actions/blog';

export function DeleteBlogPostButton({ postId }: { postId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleDelete() {
    if (!confirm('Delete this post? This cannot be undone.')) return;
    setPending(true);
    const result = await deleteBlogPost(postId);
    if (result.success) { toast.success('Post deleted.'); router.refresh(); }
    else toast.error(result.error);
    setPending(false);
  }

  return (
    <button onClick={handleDelete} disabled={pending} className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 disabled:opacity-50">
      {pending ? <Loader2 size={11} className="animate-spin" /> : <Trash2 size={11} />} Delete
    </button>
  );
}
