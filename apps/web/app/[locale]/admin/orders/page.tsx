'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { AdminDataTable } from '@/components/admin/admin-data-table';
import { StatusBadge } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalPaise: number;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
  user: { name: string | null; email: string | null };
}

const STATUS_OPTIONS = [
  'ALL', 'PLACED', 'CONFIRMED', 'LOGO_APPROVAL_PENDING', 'LOGO_APPROVED',
  'PRODUCTION', 'PACKING', 'SHIPPED', 'DELIVERED', 'CANCELLED',
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const pageSize = 20;

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    if (status !== 'ALL') params.set('status', status);
    if (search) params.set('search', search);

    try {
      const res = await fetch(`/api/admin/orders?${params}`);
      const data = await res.json();
      setOrders(data.orders || []);
      setTotal(data.total || 0);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => {
    fetchOrders(); // eslint-disable-line react-hooks/set-state-in-effect
  }, [fetchOrders]);

  const columns = [
    {
      key: 'orderNumber',
      header: 'Order #',
      render: (order: Order) => (
        <Link href={`/admin/orders/${order.id}`} className="font-medium text-primary hover:underline">
          {order.orderNumber}
        </Link>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (order: Order) => (
        <span className="text-muted-foreground">{order.user.name || order.user.email || '—'}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (order: Order) => <StatusBadge status={order.status} />,
    },
    {
      key: 'payment',
      header: 'Payment',
      render: (order: Order) => (
        <div>
          <span className="text-muted-foreground">{order.paymentMethod}</span>
          <br />
          <StatusBadge status={order.paymentStatus} />
        </div>
      ),
    },
    {
      key: 'total',
      header: 'Total',
      className: 'text-right',
      render: (order: Order) => (
        <span className="font-medium">{`\u20B9${(order.totalPaise / 100).toLocaleString('en-IN')}`}</span>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      render: (order: Order) => (
        <span className="text-muted-foreground">
          {new Date(order.createdAt).toLocaleDateString('en-IN')}
        </span>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">Orders</h1>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <input
          type="text"
          placeholder="Search orders..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s === 'ALL' ? 'All Statuses' : s.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
        {(search || status !== 'ALL') && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => { setSearch(''); setStatus('ALL'); setPage(1); }}
          >
            Clear filters
          </Button>
        )}
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading orders...</div>
      ) : (
        <AdminDataTable
          columns={columns}
          data={orders}
          total={total}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          keyExtractor={(order) => order.id}
          emptyMessage="No orders found"
        />
      )}
    </div>
  );
}
