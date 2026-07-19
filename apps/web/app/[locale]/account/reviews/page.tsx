'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Star } from 'lucide-react';

type Review = {
  id: string;
  rating: number;
  comment: string | null;
  hidden: boolean;
  createdAt: string;
  product: { id: string; name: Record<string, string>; slug: string; images: string[] };
};

export default function MyReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = useCallback(async () => {
    try {
      const res = await fetch('/api/account/reviews');
      if (res.ok) {
        const data = await res.json();
        setReviews(data.reviews || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchReviews(); }, [fetchReviews]);

  return (
    <div className="min-h-screen bg-muted py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link href="/account" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-6">
          <ArrowLeft className="h-4 w-4" /> Back to Account
        </Link>

        <h1 className="text-2xl font-bold text-foreground font-display mb-8">My Reviews</h1>

        {loading ? (
          <div className="text-center py-16 text-muted-foreground">Loading...</div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-16">
            <Star className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">You haven&apos;t written any reviews yet.</p>
            <Link href="/products" className="text-sm text-primary hover:underline mt-2 inline-block">Browse products</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => {
              const productName = review.product.name?.en || Object.values(review.product.name)[0] || 'Product';
              return (
                <div key={review.id} className="bg-card rounded-lg border border-border p-4">
                  <div className="flex gap-4">
                    <Link href={`/products/${review.product.slug}`} className="shrink-0">
                      <div className="w-16 h-16 bg-muted rounded-lg overflow-hidden relative">
                        {review.product.images[0] ? (
                          <Image src={review.product.images[0]} alt={productName} fill sizes="64px" className="object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">No image</div>
                        )}
                      </div>
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/products/${review.product.slug}`} className="font-medium text-foreground hover:text-primary line-clamp-1">
                        {productName}
                      </Link>
                      <div className="flex items-center gap-0.5 mt-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className={`h-3.5 w-3.5 ${s <= review.rating ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground'}`} />
                        ))}
                      </div>
                      {review.comment && <p className="text-sm text-muted-foreground mt-2">{review.comment}</p>}
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString()}</span>
                        {review.hidden && (
                          <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">Hidden by admin</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
