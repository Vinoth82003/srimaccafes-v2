'use client';

import { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import { Button } from '@/components/ui/button';

type EligibleOrder = { id: string; orderNumber: string };

type Props = {
  productId: string;
  onSubmitted: () => void;
};

export function ReviewForm({ productId, onSubmitted }: Props) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [eligibleOrders, setEligibleOrders] = useState<EligibleOrder[]>([]);
  const [selectedOrder, setSelectedOrder] = useState('');
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    fetch('/api/orders')
      .then((res) => res.json())
      .then((data) => {
        const delivered = (data.orders || []).filter(
          (o: { status: string; items: Array<Record<string, unknown>> }) =>
            o.status === 'DELIVERED' &&
            o.items.some((item) => item.productId === productId)
        );
        setEligibleOrders(delivered.map((o: { id: string; orderNumber: string }) => ({ id: o.id, orderNumber: o.orderNumber })));
        if (delivered.length === 1) setSelectedOrder(delivered[0].id);
      })
      .finally(() => setLoadingOrders(false));
  }, [productId]);

  const handleSubmit = async () => {
    if (rating === 0) { setError('Please select a rating'); return; }
    if (!selectedOrder) { setError('Please select an order'); return; }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, orderId: selectedOrder, rating, comment: comment || undefined }),
      });

      if (res.ok) {
        onSubmitted();
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to submit review');
      }
    } catch {
      setError('Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingOrders) return null;
  if (eligibleOrders.length === 0) return null;

  return (
    <div className="bg-muted rounded-lg p-4 space-y-3">
      <h4 className="text-sm font-medium text-foreground">Write a Review</h4>

      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button key={star} onMouseEnter={() => setHoveredRating(star)} onMouseLeave={() => setHoveredRating(0)} onClick={() => setRating(star)} className="p-0.5">
            <Star className={`h-5 w-5 ${star <= (hoveredRating || rating) ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground'}`} />
          </button>
        ))}
        <span className="text-sm text-muted-foreground ml-2">{rating > 0 ? ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating] : 'Select rating'}</span>
      </div>

      {eligibleOrders.length > 1 && (
        <select value={selectedOrder} onChange={(e) => setSelectedOrder(e.target.value)} className="w-full px-3 py-2 border border-border rounded-lg text-sm">
          <option value="">Select order</option>
          {eligibleOrders.map((o) => <option key={o.id} value={o.id}>{o.orderNumber}</option>)}
        </select>
      )}

      <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share your experience (optional)" rows={3} className="w-full px-3 py-2 border border-border rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring" />

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button onClick={handleSubmit} disabled={submitting} size="sm">
        {submitting ? 'Submitting...' : 'Submit Review'}
      </Button>
    </div>
  );
}
