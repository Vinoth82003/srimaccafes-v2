'use client';

import { useMemo } from 'react';
import { Heart } from 'lucide-react';
import { useWishlist } from '@/components/shared/wishlist-provider';

type Props = {
  productId: string;
  variantId?: string;
  className?: string;
};

export function WishlistButton({ productId, variantId, className = '' }: Props) {
  const { items, loading, refetch } = useWishlist();

  const match = useMemo(
    () =>
      items.find(
        (item) =>
          item.productId === productId &&
          (variantId ? item.variantId === variantId : true)
      ),
    [items, productId, variantId]
  );

  const isInWishlist = !!match;
  const wishlistItemId = match?.id ?? null;

  const toggle = async () => {
    if (loading) return;

    if (isInWishlist && wishlistItemId) {
      await fetch(`/api/wishlist/${wishlistItemId}`, { method: 'DELETE' });
      await refetch();
    } else {
      const res = await fetch('/api/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, variantId }),
      });
      if (res.ok) {
        await refetch();
      }
    }
  };

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle();
      }}
      className={`p-1.5 rounded-full transition-colors ${
        isInWishlist
          ? 'text-red-500 hover:text-red-600'
          : 'text-muted-foreground hover:text-red-400'
      } ${className}`}
      aria-label={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
    >
      <Heart className={`h-5 w-5 ${isInWishlist ? 'fill-current' : ''}`} />
    </button>
  );
}
