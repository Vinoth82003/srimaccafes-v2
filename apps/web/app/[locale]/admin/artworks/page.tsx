'use client';

import { useState, useEffect, useCallback } from 'react';
import { CheckCircle, XCircle, Clock, Eye } from 'lucide-react';
import Link from 'next/link';
import { usePrompt } from '@/components/ui/prompt-dialog';

type Artwork = {
  id: string;
  status: string;
  fileUrl: string;
  reviewNote: string | null;
  createdAt: string;
};

export default function ArtworksPage() {
  const { prompt, Prompt } = usePrompt();
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [statusFilter, setStatusFilter] = useState('PENDING');
  const [loading, setLoading] = useState(true);

  const fetchArtworks = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      const res = await fetch(`/api/admin/artworks?${params}`);
      if (res.ok) {
        const data = await res.json();
        setArtworks(data.artworks);
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { fetchArtworks(); }, [fetchArtworks]); // eslint-disable-line react-hooks/set-state-in-effect

  const handleReview = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    let notes: string | null = null;
    if (status === 'REJECTED') {
      notes = await prompt('Rejection reason (optional):', { type: 'textarea' });
      if (notes === null) return;
    }
    await fetch(`/api/admin/artworks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, notes }),
    });
    fetchArtworks();
  };

  return (
    <div className="space-y-6">
      <Prompt />
      <div>
        <h1 className="text-2xl font-bold text-foreground">Logo Artwork Review</h1>
        <p className="text-sm text-muted-foreground">Review customer-submitted logo artwork for custom prints</p>
      </div>

      <div className="flex items-center gap-2">
        {(['PENDING', 'APPROVED', 'REJECTED', 'ALL'] as const).map((s) => (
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

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      ) : artworks.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">No artworks found</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {artworks.map((a) => (
            <div key={a.id} className="bg-card rounded-lg border border-border overflow-hidden">
              <div className="aspect-square bg-muted flex items-center justify-center p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={a.fileUrl} alt="Logo artwork" className="max-h-full max-w-full object-contain" />
              </div>
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                    a.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                    a.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {a.status === 'PENDING' ? <Clock className="h-3 w-3" /> :
                     a.status === 'APPROVED' ? <CheckCircle className="h-3 w-3" /> :
                     <XCircle className="h-3 w-3" />}
                    {a.status}
                  </span>
                  <span className="text-xs text-muted-foreground">{new Date(a.createdAt).toLocaleDateString()}</span>
                </div>
                {a.reviewNote && <p className="text-xs text-muted-foreground italic">&ldquo;{a.reviewNote}&rdquo;</p>}
                <div className="flex gap-2 pt-1">
                  <Link
                    href={`/admin/artworks/${a.id}`}
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg border border-border text-sm text-muted-foreground hover:bg-accent"
                  >
                    <Eye className="h-3.5 w-3.5" /> View
                  </Link>
                  {a.status === 'PENDING' && (
                    <>
                      <button
                        onClick={() => handleReview(a.id, 'APPROVED')}
                        className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-green-600 text-white text-sm hover:bg-green-700"
                      >
                        <CheckCircle className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => handleReview(a.id, 'REJECTED')}
                        className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-red-600 text-white text-sm hover:bg-red-700"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
