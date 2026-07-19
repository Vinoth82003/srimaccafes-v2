'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BilingualEditor } from '@/components/admin/bilingual-editor';
import { ImageUpload } from '@/components/admin/image-upload';
import { StatusBadge } from '@/components/admin/status-badge';

const CATEGORIES = [
  'PLAIN', 'CHOCOLATE', 'STRAWBERRY', 'MANGO', 'ORANGE',
  'CUSTOM_FLAVOUR', 'LOGO_PRINTED', 'CUSTOM_FLAVOUR_LOGO',
];

interface ProductData {
  id: string;
  name: Record<string, string>;
  slug: string;
  category: string;
  description: Record<string, string>;
  images: string[];
  shelfLifeDays: number;
  active: boolean;
  variants: Array<{
    id: string;
    size: string;
    capacityMl: number;
    heightMm: number;
    topDiameterMm: number;
    bottomDiameterMm: number;
    weightG: number;
    pricePaise: number;
    inStock: boolean;
  }>;
}

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [product, setProduct] = useState<ProductData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [name, setName] = useState({ en: '', ta: '' });
  const [category, setCategory] = useState('PLAIN');
  const [description, setDescription] = useState({ en: '', ta: '' });
  const [images, setImages] = useState<string[]>([]);
  const [shelfLifeDays, setShelfLifeDays] = useState(30);
  const [active, setActive] = useState(true);
  const [variants, setVariants] = useState<ProductData['variants']>([]);

  const fetchProduct = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/products/${id}`);
      if (!res.ok) { router.push('/admin/products'); return; }
      const data = await res.json();
      setProduct(data);
      setName(data.name || { en: '', ta: '' });
      setCategory(data.category);
      setDescription(data.description || { en: '', ta: '' });
      setImages(data.images || []);
      setShelfLifeDays(data.shelfLifeDays);
      setActive(data.active);
      setVariants(data.variants || []);
    } catch (error) {
      console.error('Failed to fetch product:', error);
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => { fetchProduct(); }, [fetchProduct]); // eslint-disable-line react-hooks/set-state-in-effect

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, category, description, images, shelfLifeDays, active }),
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error); }

      // Update variants
      await fetch(`/api/admin/products/${id}/variants`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          variants: variants.map(v =>
            Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'id'))
          ),
        }),
      });

      router.push('/admin/products');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center py-12 text-muted-foreground">Loading...</div>;
  if (!product) return <div className="text-center py-12 text-muted-foreground">Not found</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-foreground">Edit Product</h1>
          <StatusBadge status={active ? 'APPROVED' : 'CANCELLED'} />
        </div>
        <Button variant="ghost" onClick={() => router.back()}>← Back</Button>
      </div>

      {error && <div className="p-3 mb-4 text-sm text-red-600 bg-red-50 rounded-md">{error}</div>}

      <div className="space-y-6 max-w-3xl">
        <Card>
          <CardHeader><CardTitle className="text-lg">Basic Info</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <BilingualEditor label="Product Name" value={name} onChange={setName} required />
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Slug</label>
              <Input value={product.slug} disabled />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 border border-border rounded-lg text-sm">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <BilingualEditor label="Description" value={description} onChange={setDescription} textarea rows={4} />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Shelf Life (days)</label>
                <Input type="number" value={shelfLifeDays} onChange={(e) => setShelfLifeDays(Number(e.target.value))} />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Active</label>
                <label className="flex items-center gap-2 mt-2">
                  <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="rounded" />
                  <span className="text-sm">{active ? 'Active' : 'Inactive'}</span>
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">Images</CardTitle></CardHeader>
          <CardContent>
            <ImageUpload images={images} onChange={setImages} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">Variants ({variants.length})</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {variants.map((v) => (
                <div key={v.id} className="flex items-center gap-4 p-3 border border-border rounded-lg text-sm">
                  <span className="font-medium w-20">{v.size}</span>
                  <span className="text-muted-foreground">{v.capacityMl}ml</span>
                  <span className="font-medium">{'\u20B9'}{(v.pricePaise / 100)}</span>
                  <StatusBadge status={v.inStock ? 'APPROVED' : 'CANCELLED'} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
          <Button variant="ghost" onClick={() => router.back()}>Cancel</Button>
        </div>
      </div>
    </div>
  );
}
