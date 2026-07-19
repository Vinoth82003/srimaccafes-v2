'use client';

import { useState, useEffect, useCallback } from 'react';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import Link from 'next/link';
import { usePrompt } from '@/components/ui/prompt-dialog';

type Replacement = {
  id: string;
  status: string;
  reason: string;
  adminNote: string | null;
  createdAt: string;
  order: { id: string; orderNumber: string; totalPaise: number } | null;
  user: { id: string; name: string | null; email: string } | null;
};

export default function ReplacementsPage() {
  const { prompt, Prompt } = usePrompt();
  const [replacements, setReplacements] = useState<Replacement[]>([]);
  const [statusFilter, setStatusFilter] = useState('SUBMITTED');
  const [loading, setLoading] = useState(true);

  const fetchReplacements = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      const res = await fetch(`/api/admin/replacements?${params}`);
      if (res.ok) {
        const data = await res.json();
        setReplacements(data.requests);
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { fetchReplacements(); }, [fetchReplacements]); // eslint-disable-line react-hooks/set-state-in-effect

  const handleReview = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    const notes = await prompt(`Reason for ${status.toLowerCase()}:`, { type: 'textarea' });
    if (notes === null) return;
    await fetch(`/api/admin/replacements/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, notes: notes || undefined }),
    });
    fetchReplacements();
  };

  return (
    <div className="space-y-6">
      <Prompt />
      <div>
        <h1 className="text-2xl font-bold text-foreground">Replacement Requests</h1>
        <p className="text-sm text-muted-foreground">Review and manage product replacement requests</p>
      </div>

      <div className="flex items-center gap-2">
        {(['SUBMITTED', 'APPROVED', 'REJECTED', 'ALL'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
              statusFilter === s ? 'bg-green-700 text-white' : 'bg-muted text-muted-foreground hover:bg-muted'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Order</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Customer</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Reason</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Date</th>
              <th className="px-4 py-3 font-medium text-muted-foreground text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={6} className="text-center py-12 text-muted-foreground">Loading...</td></tr>
            ) : replacements.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-muted-foreground">No replacement requests found</td></tr>
            ) : replacements.map((r) => (
              <tr key={r.id} className="hover:bg-muted">
                <td className="px-4 py-3">
                  {r.order && (
                    <Link href={`/admin/orders/${r.order.id}`} className="text-green-700 hover:underline font-mono text-xs">
                      {r.order.orderNumber}
                    </Link>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium text-foreground">{r.user?.name || r.user?.email || '—'}</div>
                </td>
                <td className="px-4 py-3 text-foreground max-w-xs truncate">{r.reason}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                    r.status === 'SUBMITTED' ? 'bg-yellow-100 text-yellow-700' :
                    r.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {r.status === 'SUBMITTED' ? <Clock className="h-3 w-3" /> :
                     r.status === 'APPROVED' ? <CheckCircle className="h-3 w-3" /> :
                     <XCircle className="h-3 w-3" />}
                    {r.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{new Date(r.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/admin/replacements/${r.id}`}
                      className="px-2 py-1 text-xs text-muted-foreground hover:bg-muted rounded"
                    >
                      View
                    </Link>
                    {r.status === 'SUBMITTED' && (
                      <>
                        <button
                          onClick={() => handleReview(r.id, 'APPROVED')}
                          className="px-2 py-1 text-xs text-green-700 hover:bg-green-50 rounded"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleReview(r.id, 'REJECTED')}
                          className="px-2 py-1 text-xs text-red-700 hover:bg-red-50 rounded"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
