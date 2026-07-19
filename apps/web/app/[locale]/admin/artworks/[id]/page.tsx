'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';
import Link from 'next/link';
import { usePrompt } from '@/components/ui/prompt-dialog';

type ArtworkDetail = {
  id: string;
  status: string;
  fileUrl: string;
  reviewNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
  user: { id: string; name: string | null; email: string; phone: string | null } | null;
};

export default function ArtworkDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { prompt, Prompt } = usePrompt();
  const [artwork, setArtwork] = useState<ArtworkDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchArtwork = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/artworks/${id}`);
      if (res.ok) setArtwork(await res.json());
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchArtwork(); }, [fetchArtwork]); // eslint-disable-line react-hooks/set-state-in-effect

  const handleReview = async (status: 'APPROVED' | 'REJECTED') => {
    let notes: string | null = null;
    if (status === 'REJECTED') {
      notes = await prompt('Rejection reason (optional):', { type: 'textarea' });
      if (notes === null) return;
    }
    await fetch(`/api/admin/artworks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, notes: notes || undefined }),
    });
    fetchArtwork();
  };

  if (loading) return <div className="py-12 text-center text-muted-foreground">Loading...</div>;
  if (!artwork) return <div className="py-12 text-center text-muted-foreground">Artwork not found</div>;

  return (
    <div className="space-y-6">
      <Prompt />
      <Link href="/admin/artworks" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to artworks
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="aspect-square bg-muted rounded flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={artwork.fileUrl} alt="Logo artwork" className="max-h-full max-w-full object-contain" />
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-card rounded-lg border border-border p-5">
            <h2 className="text-lg font-semibold text-foreground mb-3">Artwork Details</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Status</dt>
                <dd>
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                    artwork.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                    artwork.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {artwork.status}
                  </span>
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Submitted</dt>
                <dd className="text-foreground">{new Date(artwork.createdAt).toLocaleString()}</dd>
              </div>
            </dl>
          </div>

          {artwork.user && (
            <div className="bg-card rounded-lg border border-border p-5">
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Customer</h3>
              <p className="text-sm font-medium text-foreground">{artwork.user.name || 'No name'}</p>
              <p className="text-xs text-muted-foreground">{artwork.user.email}</p>
              {artwork.user.phone && <p className="text-xs text-muted-foreground">{artwork.user.phone}</p>}
            </div>
          )}

          {artwork.reviewNote && (
            <div className="bg-card rounded-lg border border-border p-5">
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Review Notes</h3>
              <p className="text-sm text-foreground">{artwork.reviewNote}</p>
            </div>
          )}

          {artwork.status === 'PENDING' && (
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
