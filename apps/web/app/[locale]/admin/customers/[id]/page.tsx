'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

type CustomerDetail = {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  type: string;
  createdAt: string;
  totalOrders: number;
  totalSpent: number;
  businessName: string | null;
  gstin: string | null;
  billingAddress: string | null;
  orders: { id: string; orderNumber: string; status: string; totalPaise: number; createdAt: string }[];
};

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  CONFIRMED: 'bg-blue-100 text-blue-700',
  PROCESSING: 'bg-indigo-100 text-indigo-700',
  SHIPPED: 'bg-purple-100 text-purple-700',
  DELIVERED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
  REFUNDED: 'bg-orange-100 text-orange-700',
};

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchCustomer = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/customers/${id}`);
      if (res.ok) {
        setCustomer(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchCustomer(); }, [fetchCustomer]); // eslint-disable-line react-hooks/set-state-in-effect

  if (loading) return <div className="py-12 text-center text-muted-foreground">Loading...</div>;
  if (!customer) return <div className="py-12 text-center text-muted-foreground">Customer not found</div>;

  return (
    <div className="space-y-6">
      <Link href="/admin/customers" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to customers
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card rounded-lg border border-border p-5 md:col-span-2">
          <h2 className="text-lg font-semibold text-foreground mb-3">Customer Details</h2>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Name</dt>
            <dd className="text-foreground">{customer.name || '—'}</dd>
            <dt className="text-muted-foreground">Email</dt>
            <dd className="text-foreground">{customer.email}</dd>
            <dt className="text-muted-foreground">Phone</dt>
            <dd className="text-foreground">{customer.phone || '—'}</dd>
            <dt className="text-muted-foreground">Type</dt>
            <dd>
              <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                customer.type === 'B2B' ? 'bg-blue-100 text-blue-700' : 'bg-muted text-foreground'
              }`}>
                {customer.type}
              </span>
            </dd>
            {customer.type === 'B2B' && <>
              <dt className="text-muted-foreground">Business Name</dt>
              <dd className="text-foreground">{customer.businessName || '—'}</dd>
              <dt className="text-muted-foreground">GSTIN</dt>
              <dd className="text-foreground font-mono text-xs">{customer.gstin || '—'}</dd>
              <dt className="text-muted-foreground">Billing Address</dt>
              <dd className="text-foreground">{customer.billingAddress || '—'}</dd>
            </>}
            <dt className="text-muted-foreground">Joined</dt>
            <dd className="text-foreground">{new Date(customer.createdAt).toLocaleDateString()}</dd>
          </dl>
        </div>

        <div className="space-y-4">
          <div className="bg-card rounded-lg border border-border p-5">
            <h3 className="text-sm font-medium text-muted-foreground">Total Orders</h3>
            <p className="text-2xl font-bold text-foreground">{customer.totalOrders}</p>
          </div>
          <div className="bg-card rounded-lg border border-border p-5">
            <h3 className="text-sm font-medium text-muted-foreground">Total Spent</h3>
            <p className="text-2xl font-bold text-foreground">₹{(customer.totalSpent / 100).toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="px-4 py-3 border-b border-border">
          <h3 className="font-semibold text-foreground">Recent Orders</h3>
        </div>
        {customer.orders.length === 0 ? (
          <p className="text-center py-8 text-muted-foreground text-sm">No orders yet</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="text-left px-4 py-2 font-medium text-muted-foreground">Order #</th>
                <th className="text-left px-4 py-2 font-medium text-muted-foreground">Status</th>
                <th className="text-left px-4 py-2 font-medium text-muted-foreground">Total</th>
                <th className="text-left px-4 py-2 font-medium text-muted-foreground">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {customer.orders.map((o) => (
                <tr key={o.id} className="hover:bg-accent">
                  <td className="px-4 py-2">
                    <Link href={`/admin/orders/${o.id}`} className="text-green-700 hover:underline font-mono text-xs">
                      {o.orderNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-2">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[o.status] || 'bg-muted text-muted-foreground'}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-foreground">₹{(o.totalPaise / 100).toLocaleString()}</td>
                  <td className="px-4 py-2 text-muted-foreground">{new Date(o.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
