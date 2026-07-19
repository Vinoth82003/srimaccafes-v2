import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  reviewCount?: number;
  className?: string;
}

const sizeMap = {
  sm: 'w-3.5 h-3.5',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
};

export function StarRating({
  rating,
  max = 5,
  size = 'md',
  showValue = false,
  reviewCount,
  className = '',
}: StarRatingProps) {
  const starSize = sizeMap[size];

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <div className="flex items-center" role="img" aria-label={`Rating: ${rating} out of ${max}`}>
        {Array.from({ length: max }, (_, i) => {
          const filled = i < Math.round(rating);
          return (
            <Star
              key={i}
              className={`${starSize} ${
                filled ? 'fill-secondary-500 text-secondary-500' : 'fill-none text-muted-foreground'
              }`}
            />
          );
        })}
      </div>
      {showValue && (
        <span className="text-sm font-medium text-foreground">{rating.toFixed(1)}</span>
      )}
      {typeof reviewCount === 'number' && (
        <span className="text-sm text-muted-foreground">({reviewCount})</span>
      )}
    </div>
  );
}
