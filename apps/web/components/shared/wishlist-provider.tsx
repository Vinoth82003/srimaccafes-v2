'use client';

import { createContext, useContext, useState, useCallback, useRef, type ReactNode } from 'react';

interface WishlistItem {
  id: string;
  productId: string;
  variantId?: string;
}

interface WishlistContextValue {
  items: WishlistItem[];
  loading: boolean;
  refetch: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue>({
  items: [],
  loading: true,
  refetch: async () => {},
});

export function useWishlist() {
  return useContext(WishlistContext);
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const fetchedRef = useRef(false);

  const fetchWishlist = useCallback(async () => {
    try {
      const res = await fetch('/api/wishlist');
      if (res.ok) {
        const data = await res.json();
        setItems(Array.isArray(data?.items) ? data.items : []);
      } else {
        setItems([]);
      }
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  if (fetchedRef.current == null) {
    fetchedRef.current = true;
    fetchWishlist();
  }

  return (
    <WishlistContext.Provider value={{ items, loading, refetch: fetchWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}
