'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShoppingCart, Package, MessageSquare, IndianRupee, RefreshCw, Building2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Breadcrumb } from '@/components/ui/breadcrumb';

interface DashboardData {
  totalOrders: number;
  totalSpent: number;
  pendingOrders: number;
  deliveredOrders: number;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    status: string;
    totalPaise: number;
    createdAt: string;
  }>;
  businessName: string | null;
  gstin: string | null;
  billingAddress: string | null;
}

function formatPrice(paise: number): string {
  return `\u20B9${(paise / 100).toLocaleString('en-IN')}`;
}

export default function B2BDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/b2b/dashboard')
      .then((r) => r.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-center py-12 text-muted-foreground">Loading dashboard...</div>;
  }

  if (!data) {
    return <div className="text-center py-12 text-muted-foreground">Failed to load dashboard</div>;
  }

  return (
    <div>
      <Breadcrumb
        items={[
          { label: 'Home', href: '/' },
          { label: 'B2B Dashboard' },
        ]}
        className="mb-6"
      />
      <h1 className="text-2xl font-bold text-foreground mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <ShoppingCart className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Orders</p>
                <p className="text-xl font-bold text-foreground">{data.totalOrders}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <IndianRupee className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Spent</p>
                <p className="text-xl font-bold text-foreground">{formatPrice(data.totalSpent)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                <Package className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-xl font-bold text-foreground">{data.pendingOrders}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Delivered</p>
                <p className="text-xl font-bold text-foreground">{data.deliveredOrders}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Business Details */}
      {(data.businessName || data.gstin || data.billingAddress) && (
        <Card className="mb-8">
          <div className="px-6 py-4 border-b border-border">
            <h2 className="font-semibold text-foreground flex items-center gap-2">
              <Building2 className="h-4 w-4" /> Business Details
            </h2>
          </div>
          <div className="px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            {data.businessName && (
              <div>
                <p className="text-muted-foreground">Business Name</p>
                <p className="font-medium text-foreground">{data.businessName}</p>
              </div>
            )}
            {data.gstin && (
              <div>
                <p className="text-muted-foreground">GSTIN</p>
                <p className="font-medium text-foreground font-mono">{data.gstin}</p>
              </div>
            )}
            {data.billingAddress && (
              <div>
                <p className="text-muted-foreground">Billing Address</p>
                <p className="font-medium text-foreground">{data.billingAddress}</p>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <Link href="/products" className="flex items-center gap-3 bg-card rounded-lg border border-border p-5 hover:border-brand-primary transition-colors">
          <ShoppingCart className="h-5 w-5 text-primary" />
          <div>
            <div className="font-medium text-foreground">Place New Order</div>
            <div className="text-xs text-muted-foreground">Browse products and order</div>
          </div>
        </Link>
        {data.recentOrders.length > 0 && (
          <button
            onClick={async () => {
              const lastOrder = data.recentOrders[0];
              const res = await fetch(`/api/orders/${lastOrder.id}/reorder`, { method: 'POST' });
              if (res.ok) window.location.href = '/cart';
            }}
            className="flex items-center gap-3 bg-card rounded-lg border border-border p-5 hover:border-brand-primary transition-colors text-left"
          >
            <RefreshCw className="h-5 w-5 text-primary" />
            <div>
              <div className="font-medium text-foreground">Reorder Last Order</div>
              <div className="text-xs text-muted-foreground">Repeat your most recent order</div>
            </div>
          </button>
        )}
      </div>

      {/* Recent Orders */}
      <Card>
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-semibold text-foreground">Recent Orders</h2>
          <Link href="/b2b/orders" className="text-sm text-primary hover:underline">
            View all
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-sm text-muted-foreground border-b border-border">
                <th className="px-6 py-3 font-medium">Order #</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium text-right">Total</th>
                <th className="px-6 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {data.recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-accent">
                  <td className="px-6 py-3">
                    <Link
                      href={`/orders/${order.id}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="px-6 py-3 text-sm">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-foreground">
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-sm font-medium text-right">
                    {formatPrice(order.totalPaise)}
                  </td>
                  <td className="px-6 py-3 text-sm text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString('en-IN')}
                  </td>
                </tr>
              ))}
              {data.recentOrders.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">
                    No orders yet.{' '}
                    <Link href="/products" className="text-primary hover:underline">
                      Browse products
                    </Link>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
