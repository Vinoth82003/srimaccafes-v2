'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CartItem } from '@/components/cart/cart-item';
import { CartSummary } from '@/components/cart/cart-summary';

interface CartPageProps {
  params: Promise<{ locale: string }>;
}

type CartItemData = {
  id: string;
  productId: string;
  variantId: string;
  quantity: number;
  product: {
    id: string;
    name: string | Record<string, string>;
    slug: string;
    images: string[];
    category: string;
  };
  variant: {
    id: string;
    size: string;
    pricePaise: number;
    inStock: boolean;
  };
  subtotal: number;
};

type CartData = {
  items: CartItemData[];
  subtotal: number;
  itemCount: number;
};

export default function CartPage({ params }: CartPageProps) {
  const [locale, setLocale] = useState('en');
  const [cart, setCart] = useState<CartData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchCart = useCallback(async () => {
    try {
      const response = await fetch('/api/cart');
      const data = await response.json();
      setCart(data);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    params.then((p) => {
      if (active) setLocale(p.locale);
    });
    void fetchCart(); // eslint-disable-line react-hooks/set-state-in-effect
    return () => { active = false; };
  }, [params, fetchCart]);

  const handleUpdateQuantity = async (itemId: string, quantity: number) => {
    try {
      const response = await fetch(`/api/cart/items/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity }),
      });

      if (response.ok) {
        fetchCart();
      }
    } catch (error) {
      console.error('Failed to update quantity:', error);
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    try {
      const response = await fetch(`/api/cart/items/${itemId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchCart();
      }
    } catch (error) {
      console.error('Failed to remove item:', error);
    }
  };

  const content = {
    en: {
      title: 'Shopping Cart',
      empty: 'Your cart is empty',
      continueShopping: 'Continue Shopping',
      proceedToCheckout: 'Proceed to Checkout',
    },
    ta: {
      title: 'ஷாப்பிங் கார்ட்',
      empty: 'உங்கள் கார்ட் காலியாக உள்ளது',
      continueShopping: 'ஷாப்பிங்கைத் தொடரவும்',
      proceedToCheckout: 'செக்அவுட்டுக்குச் செல்லவும்',
    },
  };

  const t = content[locale as 'en' | 'ta'] || content.en;

  if (loading) {
    return (
      <div className="min-h-screen bg-muted py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-12">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-foreground font-display mb-8">
          {t.title}
        </h1>

        {!cart || cart.items.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-6">{t.empty}</p>
            <Link href="/products">
              <Button>{t.continueShopping}</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-6">
                    {cart.items.map((item) => (
                      <CartItem
                        key={item.id}
                        item={item}
                        locale={locale}
                        onUpdateQuantity={handleUpdateQuantity}
                        onRemove={handleRemoveItem}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Summary */}
            <div>
              <CartSummary
                subtotal={cart.subtotal}
                itemCount={cart.itemCount}
                locale={locale}
              />
              <div className="mt-6">
                <Link href="/checkout">
                  <Button className="w-full" size="lg">
                    {t.proceedToCheckout}
                  </Button>
                </Link>
              </div>
              <div className="mt-4 text-center">
                <Link
                  href="/products"
                  className="text-primary-600 hover:text-primary-700 text-sm"
                >
                  {t.continueShopping}
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
