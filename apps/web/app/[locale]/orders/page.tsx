'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface OrdersPageProps {
  params: Promise<{ locale: string }>;
}

type OrderItem = {
  nameSnapshot: string;
  quantity: number;
};

type OrderData = {
  id: string;
  orderNumber: string;
  status: string;
  totalPaise: number;
  paymentMethod: string;
  createdAt: string;
  items: OrderItem[];
};

export default function OrdersPage({ params }: OrdersPageProps) {
  const [locale, setLocale] = useState('en');
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    try {
      const response = await fetch('/api/orders');
      const data = await response.json();
      setOrders(data.orders || []);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    params.then((p) => {
      if (active) setLocale(p.locale);
    });
    void fetchOrders(); // eslint-disable-line react-hooks/set-state-in-effect
    return () => { active = false; };
  }, [params, fetchOrders]);

  const content = {
    en: {
      title: 'My Orders',
      noOrders: 'No orders found',
      viewDetails: 'View Details',
      orderNumber: 'Order',
      status: 'Status',
      total: 'Total',
      date: 'Date',
    },
    ta: {
      title: 'என் ஆர்டர்கள்',
      noOrders: 'ஆர்டர்கள் எதுவும் இல்லை',
      viewDetails: 'விவரங்களைக் காண்க',
      orderNumber: 'ஆர்டர்',
      status: 'நிலை',
      total: 'மொத்தம்',
      date: 'தேதி',
    },
  };

  const t = content[locale as 'en' | 'ta'] || content.en;

  const formatPrice = (paise: number) => {
    return `₹${(paise / 100).toFixed(0)}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PLACED':
        return 'info';
      case 'CONFIRMED':
        return 'success';
      case 'SHIPPED':
        return 'info';
      case 'DELIVERED':
        return 'success';
      case 'CANCELLED':
        return 'error';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-muted py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-12">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-foreground font-display mb-8">
          {t.title}
        </h1>

        {orders.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">{t.noOrders}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Link key={order.id} href={`/orders/${order.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-semibold text-foreground">
                            {t.orderNumber} #{order.orderNumber}
                          </span>
                          <Badge variant={getStatusColor(order.status) as 'default' | 'success' | 'error' | 'warning' | 'info'}>
                            {order.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {order.items.length} item(s)
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-lg text-primary-600">
                          {formatPrice(order.totalPaise)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {order.paymentMethod}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
