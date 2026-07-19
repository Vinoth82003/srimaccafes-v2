'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { StatCard } from '@/components/admin/stat-card';
import { Badge } from '@/components/ui/badge';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import {
  ShoppingCart,
  Package,
  IndianRupee,
  Users,
  Palette,
  RefreshCw,
  MessageSquare,
  ArrowRight,
} from 'lucide-react';

interface DashboardData {
  totalOrders: number;
  ordersThisWeek: number;
  ordersThisMonth: number;
  revenueThisWeek: number;
  revenueThisMonth: number;
  pendingLogoReviews: number;
  pendingReplacements: number;
  newEnquiries: number;
  totalCustomers: number;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    status: string;
    totalPaise: number;
    paymentMethod: string;
    paymentStatus: string;
    createdAt: string;
    user: { name: string | null; email: string | null };
  }>;
}

function formatPrice(paise: number): string {
  return `\u20B9${(paise / 100).toLocaleString('en-IN')}`;
}

function getStatusColor(status: string) {
  switch (status) {
    case 'PLACED':
      return 'info';
    case 'CONFIRMED':
      return 'success';
    case 'SHIPPED':
    case 'PRODUCTION':
    case 'PACKING':
      return 'info';
    case 'DELIVERED':
      return 'success';
    case 'CANCELLED':
      return 'error';
    default:
      return 'default';
  }
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/dashboard')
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
    <section>
      <Breadcrumb
        items={[
          { label: 'Admin', href: '/admin' },
          { label: 'Dashboard' },
        ]}
        className="mb-6"
      />
      <h1 className="text-2xl font-bold text-foreground mb-6">Dashboard</h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Orders"
          value={data.totalOrders}
          subtitle={`${data.ordersThisWeek} this week`}
          icon={<ShoppingCart className="w-5 h-5 text-primary" />}
        />
        <StatCard
          label="Revenue (Month)"
          value={formatPrice(data.revenueThisMonth)}
          subtitle={`${formatPrice(data.revenueThisWeek)} this week`}
          icon={<IndianRupee className="w-5 h-5 text-primary" />}
        />
        <StatCard
          label="Customers"
          value={data.totalCustomers}
          icon={<Users className="w-5 h-5 text-primary" />}
        />
        <StatCard
          label="Products"
          value={data.ordersThisMonth}
          subtitle={`${data.ordersThisMonth} orders this month`}
          icon={<Package className="w-5 h-5 text-primary" />}
        />
      </div>

      {/* Pending Items */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Link
          href="/admin/logo-artwork"
          className="bg-card rounded-xl border border-border p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                <Palette className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending Logo Reviews</p>
                <p className="text-xl font-bold text-foreground">{data.pendingLogoReviews}</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground" />
          </div>
        </Link>

        <Link
          href="/admin/replacements"
          className="bg-card rounded-xl border border-border p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <RefreshCw className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending Replacements</p>
                <p className="text-xl font-bold text-foreground">{data.pendingReplacements}</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground" />
          </div>
        </Link>

        <Link
          href="/admin/enquiries"
          className="bg-card rounded-xl border border-border p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">New Enquiries</p>
                <p className="text-xl font-bold text-foreground">{data.newEnquiries}</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground" />
          </div>
        </Link>
      </div>

      {/* Recent Orders */}
      <div className="bg-card rounded-xl border border-border">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-semibold text-foreground">Recent Orders</h2>
          <Link href="/admin/orders" className="text-sm text-primary hover:underline">
            View all
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-sm text-muted-foreground border-b border-border">
                <th className="px-6 py-3 font-medium">Order #</th>
                <th className="px-6 py-3 font-medium">Customer</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Payment</th>
                <th className="px-6 py-3 font-medium text-right">Total</th>
                <th className="px-6 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {data.recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-accent">
                  <td className="px-6 py-3">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="px-6 py-3 text-sm text-muted-foreground">
                    {order.user.name || order.user.email || '—'}
                  </td>
                  <td className="px-6 py-3">
                    <Badge variant={getStatusColor(order.status) as 'default' | 'success' | 'error' | 'warning' | 'info'}>
                      {order.status}
                    </Badge>
                  </td>
                  <td className="px-6 py-3 text-sm text-muted-foreground">
                    {order.paymentMethod}
                  </td>
                  <td className="px-6 py-3 text-sm font-medium text-right">
                    {formatPrice(order.totalPaise)}
                  </td>
                  <td className="px-6 py-3 text-sm text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
           </table>
        </div>
      </div>
    </section>
  );
}
