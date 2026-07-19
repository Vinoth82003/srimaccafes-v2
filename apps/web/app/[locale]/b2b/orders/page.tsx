'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

interface B2BOrder {
  id: string;
  orderNumber: string;
  status: string;
  totalPaise: number;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
  items: Array<{
    nameSnapshot: string;
    quantity: number;
    unitPricePaise: number;
  }>;
}

function formatPrice(paise: number): string {
  return `\u20B9${(paise / 100).toLocaleString('en-IN')}`;
}

function getStatusColor(status: string) {
  switch (status) {
    case 'PLACED': return 'info';
    case 'CONFIRMED': return 'success';
    case 'SHIPPED': case 'PRODUCTION': case 'PACKING': return 'info';
    case 'DELIVERED': return 'success';
    case 'CANCELLED': return 'error';
    default: return 'default';
  }
}

const STATUS_FILTERS = ['ALL', 'PLACED', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as const;

export default function B2BOrdersPage() {
  const [orders, setOrders] = useState<B2BOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  useEffect(() => {
    fetch('/api/orders')
      .then((r) => r.json())
      .then((data) => setOrders(data.orders || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = statusFilter === 'ALL' ? orders : orders.filter((o) => o.status === statusFilter);

  if (loading) {
    return <div className="text-center py-12 text-muted-foreground">Loading orders...</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">My Orders</h1>

      <div className="flex flex-wrap gap-2 mb-6">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              statusFilter === s
                ? 'bg-primary text-white'
                : 'bg-muted text-muted-foreground hover:bg-muted'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground mb-4">
            {orders.length === 0
              ? "You haven't placed any orders yet."
              : 'No orders match this filter.'}
          </p>
          {orders.length === 0 && (
            <Link href="/products" className="text-primary hover:underline font-medium">
              Browse products
            </Link>
          )}
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <Card key={order.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <Link
                    href={`/orders/${order.id}`}
                    className="font-semibold text-primary hover:underline"
                  >
                    {order.orderNumber}
                  </Link>
                  <p className="text-sm text-muted-foreground mt-1">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <Badge variant={getStatusColor(order.status) as 'default' | 'success' | 'error' | 'warning' | 'info'}>
                    {order.status}
                  </Badge>
                  <p className="text-lg font-bold text-foreground mt-1">{formatPrice(order.totalPaise)}</p>
                </div>
              </div>

              <div className="border-t border-border pt-3">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm text-muted-foreground py-1">
                    <span>{item.nameSnapshot} x {item.quantity}</span>
                    <span>{formatPrice(item.unitPricePaise * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                <span className="text-sm text-muted-foreground">
                  {order.paymentMethod} &middot; {order.paymentStatus}
                </span>
                <Link
                  href={`/orders/${order.id}`}
                  className="text-sm text-primary hover:underline"
                >
                  View Details
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
