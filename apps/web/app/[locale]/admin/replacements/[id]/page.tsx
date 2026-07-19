'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';
import Link from 'next/link';
import { usePrompt } from '@/components/ui/prompt-dialog';

type ReplacementDetail = {
  id: string;
  status: string;
  reason: string;
  unboxingVideoUrl: string;
  adminNote: string | null;
  createdAt: string;
  order: { id: string; orderNumber: string; totalPaise: number; status: string } | null;
  user: { id: string; name: string | null; email: string; phone: string | null } | null;
};

export default function ReplacementDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { prompt, Prompt } = usePrompt();
  const [replacement, setReplacement] = useState<ReplacementDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchReplacement = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/replacements/${id}`);
      if (res.ok) setReplacement(await res.json());
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchReplacement(); }, [fetchReplacement]); // eslint-disable-line react-hooks/set-state-in-effect

  const handleReview = async (status: 'APPROVED' | 'REJECTED') => {
    const notes = await prompt(`Reason for ${status.toLowerCase()}:`, { type: 'textarea' });
    if (notes === null) return;
    await fetch(`/api/admin/replacements/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, notes: notes || undefined }),
    });
    fetchReplacement();
  };

  if (loading) return <div className="py-12 text-center text-muted-foreground">Loading...</div>;
  if (!replacement) return <div className="py-12 text-center text-muted-foreground">Request not found</div>;

  return (
    <div className="space-y-6">
      <Prompt />
      <Link href="/admin/replacements" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to replacements
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card rounded-lg border border-border p-5">
          <h2 className="text-lg font-semibold text-foreground mb-3">Replacement Request</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Status</dt>
              <dd>
                <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                  replacement.status === 'SUBMITTED' ? 'bg-yellow-100 text-yellow-700' :
                  replacement.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                  'bg-red-100 text-red-700'
                }`}>{replacement.status}</span>
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Submitted</dt>
              <dd className="text-foreground">{new Date(replacement.createdAt).toLocaleString()}</dd>
            </div>
          </dl>
          <div className="mt-4">
            <h3 className="text-sm font-medium text-muted-foreground mb-1">Reason</h3>
            <p className="text-sm text-foreground">{replacement.reason}</p>
          </div>
          {replacement.unboxingVideoUrl && (
            <div className="mt-3">
              <h3 className="text-sm font-medium text-muted-foreground mb-1">Unboxing Video</h3>
              <a href={replacement.unboxingVideoUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-green-700 hover:underline">
                View video
              </a>
            </div>
          )}
          {replacement.adminNote && (
            <div className="mt-3">
              <h3 className="text-sm font-medium text-muted-foreground mb-1">Admin Notes</h3>
              <p className="text-sm text-foreground">{replacement.adminNote}</p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          {replacement.user && (
            <div className="bg-card rounded-lg border border-border p-5">
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Customer</h3>
              <p className="text-sm font-medium text-foreground">{replacement.user.name || 'No name'}</p>
              <p className="text-xs text-muted-foreground">{replacement.user.email}</p>
              {replacement.user.phone && <p className="text-xs text-muted-foreground">{replacement.user.phone}</p>}
            </div>
          )}

          {replacement.order && (
            <div className="bg-card rounded-lg border border-border p-5">
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Original Order</h3>
              <Link href={`/admin/orders/${replacement.order.id}`} className="text-sm font-mono text-green-700 hover:underline">
                {replacement.order.orderNumber}
              </Link>
              <p className="text-xs text-muted-foreground">₹{(replacement.order.totalPaise / 100).toLocaleString()}</p>
            </div>
          )}

          {replacement.status === 'SUBMITTED' && (
            <div className="flex gap-3">
              <button
                onClick={() => handleReview('APPROVED')}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700"
              >
                <CheckCircle className="h-4 w-4" /> Approve
              </button>
              <button
                onClick={() => handleReview('REJECTED')}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700"
              >
                <XCircle className="h-4 w-4" /> Reject
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
