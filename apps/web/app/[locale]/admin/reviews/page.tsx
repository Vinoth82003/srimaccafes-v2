'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, Star, Eye, EyeOff, Filter } from 'lucide-react';

type Review = {
  id: string;
  rating: number;
  comment: string | null;
  moderated: boolean;
  hidden: boolean;
  createdAt: string;
  user: { id: string; name: string | null; email: string | null };
  product: { id: string; name: Record<string, string>; slug: string };
};

type Pagination = { page: number; limit: number; total: number; totalPages: number };

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'pending' | 'hidden' | 'all'>('pending');
  const [page, setPage] = useState(1);

  const fetchReviews = useCallback(async (f: string, p: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/reviews?filter=${f}&page=${p}&limit=15`);
      if (res.ok) {
        const data = await res.json();
        setReviews(data.reviews);
        setPagination(data.pagination);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchReviews(filter, page); }, [filter, page, fetchReviews]); // eslint-disable-line react-hooks/set-state-in-effect

  const toggleHidden = async (reviewId: string, currentlyHidden: boolean) => {
    const res = await fetch(`/api/admin/reviews/${reviewId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hidden: !currentlyHidden }),
    });
    if (res.ok) {
      setReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId ? { ...r, hidden: !currentlyHidden, moderated: true } : r
        )
      );
    }
  };

  return (
    <div className="space-y-6">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to admin
      </Link>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Review Moderation</h1>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          {(['pending', 'hidden', 'all'] as const).map((f) => (
            <button
              key={f}
              onClick={() => { setFilter(f); setPage(1); }}
              className={`px-3 py-1.5 text-sm rounded-md ${
                filter === f ? 'bg-green-700 text-white' : 'bg-muted text-muted-foreground hover:bg-muted'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">No reviews found</div>
      ) : (
        <div className="bg-card rounded-lg border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Product</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">User</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Rating</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Comment</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Date</th>
                <th className="text-right px-4 py-3 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {reviews.map((review) => {
                const productName = review.product.name?.en || Object.values(review.product.name)[0] || 'Product';
                return (
                  <tr key={review.id} className={`hover:bg-muted ${review.hidden ? 'opacity-50' : ''}`}>
                    <td className="px-4 py-3">
                      <Link href={`/products/${review.product.slug}`} className="text-green-700 hover:underline" target="_blank">
                        {productName}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-foreground">{review.user.name || '—'}</div>
                      <div className="text-xs text-muted-foreground">{review.user.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className={`h-3.5 w-3.5 ${s <= review.rating ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground'}`} />
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground max-w-xs truncate">{review.comment || '—'}</td>
                    <td className="px-4 py-3 text-muted-foreground">{new Date(review.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => toggleHidden(review.id, review.hidden)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium ${
                          review.hidden
                            ? 'bg-red-100 text-red-700 hover:bg-red-200'
                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                        }`}
                      >
                        {review.hidden ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        {review.hidden ? 'Unhide' : 'Hide'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="px-3 py-1.5 text-sm border border-border rounded-md disabled:opacity-40">Prev</button>
          <span className="text-sm text-muted-foreground">Page {pagination.page} of {pagination.totalPages}</span>
          <button onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))} disabled={page >= pagination.totalPages} className="px-3 py-1.5 text-sm border border-border rounded-md disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
}
