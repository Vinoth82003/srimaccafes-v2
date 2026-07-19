'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/admin/status-badge';
import { getAllowedTransitions } from '@/lib/admin-utils';
import { OrderStatus } from '@prisma/client';

interface OrderDetail {
  id: string;
  orderNumber: string;
  status: string;
  totalPaise: number;
  subtotalPaise: number;
  shippingPaise: number;
  smallOrderSurchargePaise: number;
  paymentMethod: string;
  paymentStatus: string;
  shippingAddress: Record<string, string>;
  items: Array<{
    nameSnapshot: Record<string, string>;
    category: string;
    size: string;
    unitPricePaise: number;
    quantity: number;
    inkColors: string[];
  }>;
  statusHistory: Array<{
    status: string;
    note?: string;
    at: string;
    changedBy?: string;
  }>;
  createdAt: string;
  user: { id: string; name: string | null; email: string | null; phone: string | null; type: string };
}

function formatPrice(paise: number): string {
  return `\u20B9${(paise / 100).toLocaleString('en-IN')}`;
}

export default function AdminOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [note, setNote] = useState('');

  const fetchOrder = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/orders/${id}`);
      if (!res.ok) {
        router.push('/admin/orders');
        return;
      }
      const data = await res.json();
      setOrder(data);
      const allowed = getAllowedTransitions(data.status as OrderStatus);
      if (allowed.length > 0) setSelectedStatus(allowed[0]);
    } catch (error) {
      console.error('Failed to fetch order:', error);
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    fetchOrder(); // eslint-disable-line react-hooks/set-state-in-effect
  }, [fetchOrder]);

  const handleStatusUpdate = async () => {
    if (!selectedStatus) return;
    setUpdating(true);

    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: selectedStatus, note }),
      });

      if (res.ok) {
        setNote('');
        fetchOrder();
      }
    } catch (error) {
      console.error('Failed to update status:', error);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-muted-foreground">Loading order...</div>;
  }

  if (!order) {
    return <div className="text-center py-12 text-muted-foreground">Order not found</div>;
  }

  const allowedTransitions = getAllowedTransitions(order.status as OrderStatus);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-foreground">Order #{order.orderNumber}</h1>
          <StatusBadge status={order.status} />
        </div>
        <Button variant="ghost" onClick={() => router.push('/admin/orders')}>
          ← Back to Orders
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Order info + items */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Subtotal</span>
                  <p className="font-medium">{formatPrice(order.subtotalPaise)}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Shipping</span>
                  <p className="font-medium">{order.shippingPaise === 0 ? 'Free' : formatPrice(order.shippingPaise)}</p>
                </div>
                {order.smallOrderSurchargePaise > 0 && (
                  <div>
                    <span className="text-muted-foreground">Small Order Surcharge</span>
                    <p className="font-medium">{formatPrice(order.smallOrderSurchargePaise)}</p>
                  </div>
                )}
                <div>
                  <span className="text-muted-foreground">Total</span>
                  <p className="font-bold text-lg">{formatPrice(order.totalPaise)}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Payment Method</span>
                  <p className="font-medium">{order.paymentMethod}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Payment Status</span>
                  <StatusBadge status={order.paymentStatus} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Items */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-start border-b border-border pb-4 last:border-0">
                    <div>
                      <p className="font-medium text-foreground">
                        {typeof item.nameSnapshot === 'object'
                          ? (item.nameSnapshot.en || JSON.stringify(item.nameSnapshot))
                          : item.nameSnapshot}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {item.size} · Qty: {item.quantity} × {formatPrice(item.unitPricePaise)}
                      </p>
                      {item.inkColors.length > 0 && (
                        <p className="text-sm text-muted-foreground">Ink: {item.inkColors.join(', ')}</p>
                      )}
                    </div>
                    <span className="font-medium">{formatPrice(item.unitPricePaise * item.quantity)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right column: Customer + Status + Timeline */}
        <div className="space-y-6">
          {/* Customer */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p><span className="text-muted-foreground">Name:</span> {order.user.name || '—'}</p>
              <p><span className="text-muted-foreground">Email:</span> {order.user.email || '—'}</p>
              <p><span className="text-muted-foreground">Phone:</span> {order.user.phone || '—'}</p>
              <p><span className="text-muted-foreground">Type:</span> {order.user.type}</p>
            </CardContent>
          </Card>

          {/* Shipping Address */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Shipping Address</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p>{order.shippingAddress.line1}</p>
              {order.shippingAddress.line2 && <p>{order.shippingAddress.line2}</p>}
              <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}</p>
              <p className="mt-1">Phone: {order.shippingAddress.phone}</p>
            </CardContent>
          </Card>

          {/* Update Status */}
          {allowedTransitions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Update Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm"
                >
                  {allowedTransitions.map((s) => (
                    <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                  ))}
                </select>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Note (optional)"
                  rows={2}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm resize-none"
                />
                <Button onClick={handleStatusUpdate} disabled={updating} fullWidth>
                  {updating ? 'Updating...' : 'Update Status'}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Status Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Status History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[...order.statusHistory].reverse().map((event, index) => (
                  <div key={index} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className={`w-2.5 h-2.5 rounded-full ${index === 0 ? 'bg-primary' : 'bg-muted'}`} />
                      {index < order.statusHistory.length - 1 && (
                        <div className="w-0.5 h-full bg-muted mt-1" />
                      )}
                    </div>
                    <div className="pb-4">
                      <StatusBadge status={event.status} />
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(event.at).toLocaleString('en-IN')}
                      </p>
                      {event.note && (
                        <p className="text-sm text-muted-foreground mt-1">{event.note}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
