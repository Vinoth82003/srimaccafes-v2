'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AdminDataTable } from '@/components/admin/admin-data-table';
import { StatusBadge } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';

interface Product {
  id: string;
  name: Record<string, string>;
  slug: string;
  category: string;
  images: string[];
  active: boolean;
  _count: { variants: number };
  createdAt: string;
}

const CATEGORIES = [
  'ALL', 'PLAIN', 'CHOCOLATE', 'STRAWBERRY', 'MANGO', 'ORANGE',
  'CUSTOM_FLAVOUR', 'LOGO_PRINTED', 'CUSTOM_FLAVOUR_LOGO',
];

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const pageSize = 20;

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (category !== 'ALL') params.set('category', category);
    if (search) params.set('search', search);

    try {
      const res = await fetch(`/api/admin/products?${params}`);
      const data = await res.json();
      setProducts(data.products || []);
      setTotal(data.total || 0);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  }, [page, category, search]);

  useEffect(() => {
    fetchProducts(); // eslint-disable-line react-hooks/set-state-in-effect
  }, [fetchProducts]);

  const columns = [
    {
      key: 'image',
      header: '',
      className: 'w-12',
      render: (p: Product) => (
        <div className="w-10 h-10 rounded-md overflow-hidden bg-muted relative">
          {p.images[0] ? (
            <Image src={p.images[0]} alt="" fill sizes="40px" className="object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">—</div>
          )}
        </div>
      ),
    },
    {
      key: 'name',
      header: 'Product',
      render: (p: Product) => (
        <Link href={`/admin/products/${p.id}`} className="font-medium text-primary hover:underline">
          {p.name.en || p.slug}
        </Link>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (p: Product) => <span className="text-muted-foreground">{p.category.replace(/_/g, ' ')}</span>,
    },
    {
      key: 'variants',
      header: 'Variants',
      render: (p: Product) => <span className="text-muted-foreground">{p._count.variants}</span>,
    },
    {
      key: 'active',
      header: 'Status',
      render: (p: Product) => (
        <StatusBadge status={p.active ? 'APPROVED' : 'CANCELLED'} />
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">Products</h1>
        <Link href="/admin/products/new">
          <Button>Add Product</Button>
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <input
          type="text"
          placeholder="Search by slug..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <select
          value={category}
          onChange={(e) => { setCategory(e.target.value); setPage(1); }}
          className="px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c === 'ALL' ? 'All Categories' : c.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading products...</div>
      ) : (
        <AdminDataTable
          columns={columns}
          data={products}
          total={total}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          keyExtractor={(p) => p.id}
          emptyMessage="No products found"
        />
      )}
    </div>
  );
}
