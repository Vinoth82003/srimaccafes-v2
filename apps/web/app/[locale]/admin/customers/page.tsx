'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

type Customer = {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  type: string;
  createdAt: string;
  totalOrders: number;
  lastOrderTotal: number;
};

type CustomersResponse = {
  customers: Customer[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};

export default function CustomersPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', String(pagination.page));
      params.set('limit', '20');
      if (search) params.set('search', search);
      if (typeFilter) params.set('type', typeFilter);

      const res = await fetch(`/api/admin/customers?${params}`);
      if (res.ok) {
        const data: CustomersResponse = await res.json();
        setCustomers(data.customers);
        setPagination(data.pagination);
      }
    } finally {
      setLoading(false);
    }
  }, [pagination.page, search, typeFilter]);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]); // eslint-disable-line react-hooks/set-state-in-effect

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Customers</h1>
        <p className="text-sm text-muted-foreground">{pagination.total} total customers</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">All Types</option>
          <option value="B2C">B2C</option>
          <option value="B2B">B2B</option>
        </select>
      </div>

      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Customer</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Type</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Orders</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Joined</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={5} className="text-center py-12 text-muted-foreground">Loading...</td></tr>
            ) : customers.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-12 text-muted-foreground">No customers found</td></tr>
            ) : customers.map((c) => (
              <tr key={c.id} className="hover:bg-accent">
                <td className="px-4 py-3">
                  <div className="font-medium text-foreground">{c.name || 'No name'}</div>
                  <div className="text-xs text-muted-foreground">{c.email}</div>
                  {c.phone && <div className="text-xs text-muted-foreground">{c.phone}</div>}
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                    c.type === 'B2B' ? 'bg-blue-100 text-blue-700' : 'bg-muted text-foreground'
                  }`}>
                    {c.type}
                  </span>
                </td>
                <td className="px-4 py-3 text-foreground">{c.totalOrders}</td>
                <td className="px-4 py-3 text-muted-foreground">{new Date(c.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => router.push(`/admin/customers/${c.id}`)}
                    className="text-green-700 hover:underline text-xs font-medium"
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPagination((prev) => ({ ...prev, page: p }))}
              className={`px-3 py-1 rounded text-sm ${
                p === pagination.page ? 'bg-green-700 text-white' : 'bg-muted text-foreground hover:bg-muted'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
