import { StarRating } from '@/components/ui/star-rating';
import { formatDate } from '@/lib/format';

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  userName: string;
}

interface ReviewListProps {
  reviews: Review[];
  emptyLabel: string;
}

export function ReviewList({ reviews, emptyLabel }: ReviewListProps) {
  if (reviews.length === 0) {
    return <p className="text-muted-foreground">{emptyLabel}</p>;
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <div key={review.id} className="border-b border-border pb-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="font-medium text-foreground">{review.userName}</span>
              <StarRating rating={review.rating} size="sm" />
            </div>
            <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
          </div>
          {review.comment && <p className="text-muted-foreground text-sm">{review.comment}</p>}
        </div>
      ))}
    </div>
  );
}
