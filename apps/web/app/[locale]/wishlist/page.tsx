'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

type WishlistProduct = {
  id: string;
  name: Record<string, string>;
  slug: string;
  images: string[];
  category: string;
  variants: { id: string; size: string; pricePaise: number; inStock: boolean }[];
};

type WishlistItem = {
  id: string;
  productId: string;
  variantId: string | null;
  createdAt: string;
  product: WishlistProduct;
};

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = useCallback(async () => {
    try {
      const res = await fetch('/api/wishlist');
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchWishlist(); }, [fetchWishlist]);

  const handleRemove = async (itemId: string) => {
    await fetch(`/api/wishlist/${itemId}`, { method: 'DELETE' });
    setItems((prev) => prev.filter((i) => i.id !== itemId));
  };

  const handleAddToCart = async (product: WishlistProduct) => {
    const variant = product.variants[0];
    if (!variant) return;
    await fetch('/api/cart/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: product.id, variantId: variant.id, quantity: 1 }),
    });
  };

  if (loading) return <div className="min-h-screen bg-muted py-12 text-center text-muted-foreground">Loading...</div>;

  return (
    <div className="min-h-screen bg-muted py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-foreground font-display mb-2">My Wishlist</h1>
        <p className="text-sm text-muted-foreground mb-8">{items.length} {items.length === 1 ? 'item' : 'items'}</p>

        {items.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">Your wishlist is empty</p>
            <Link href="/products">
              <Button>Browse Products</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => {
              const product = item.product;
              const variant = item.variantId
                ? product.variants.find((v) => v.id === item.variantId)
                : product.variants[0];
              const price = variant?.pricePaise || product.variants[0]?.pricePaise || 0;
              const productName = product.name?.en || Object.values(product.name)[0] || 'Product';

              return (
                <div key={item.id} className="bg-card rounded-lg border border-border p-4 flex gap-4">
                  <Link href={`/products/${product.slug}`} className="shrink-0">
                    <div className="w-20 h-20 bg-muted rounded-lg overflow-hidden relative">
                      {product.images[0] ? (
                        <Image src={product.images[0]} alt={productName} fill sizes="80px" className="object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">No image</div>
                      )}
                    </div>
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/products/${product.slug}`} className="font-medium text-foreground hover:text-primary line-clamp-1">
                      {productName}
                    </Link>
                    {variant && <p className="text-sm text-muted-foreground mt-0.5">{variant.size}</p>}
                    <p className="text-sm font-semibold text-foreground mt-1">₹{(price / 100).toLocaleString()}</p>
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <Button size="sm" onClick={() => handleAddToCart(product)}>
                      <ShoppingCart className="h-3.5 w-3.5 mr-1" /> Add to Cart
                    </Button>
                    <button onClick={() => handleRemove(item.id)} aria-label="Remove from wishlist" className="p-1.5 text-muted-foreground hover:text-red-600 self-center">
                      <Trash2 className="h-4 w-4" />
                    </button>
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
