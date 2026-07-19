'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BilingualEditor } from '@/components/admin/bilingual-editor';
import { ImageUpload } from '@/components/admin/image-upload';

const CATEGORIES = [
  'PLAIN', 'CHOCOLATE', 'STRAWBERRY', 'MANGO', 'ORANGE',
  'CUSTOM_FLAVOUR', 'LOGO_PRINTED', 'CUSTOM_FLAVOUR_LOGO',
];

interface VariantForm {
  size: string;
  capacityMl: number;
  heightMm: number;
  topDiameterMm: number;
  bottomDiameterMm: number;
  weightG: number;
  pricePaise: number;
  inStock: boolean;
}

export default function NewProductPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [name, setName] = useState({ en: '', ta: '' });
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('PLAIN');
  const [description, setDescription] = useState({ en: '', ta: '' });
  const [images, setImages] = useState<string[]>([]);
  const [shelfLifeDays, setShelfLifeDays] = useState(30);
  const [variants, setVariants] = useState<VariantForm[]>([
    { size: 'MEDIUM', capacityMl: 200, heightMm: 100, topDiameterMm: 85, bottomDiameterMm: 60, weightG: 35, pricePaise: 2500, inStock: true },
  ]);

  const handleAddVariant = () => {
    setVariants([...variants, { size: 'SMALL', capacityMl: 120, heightMm: 80, topDiameterMm: 70, bottomDiameterMm: 50, weightG: 25, pricePaise: 2000, inStock: true }]);
  };

  const handleRemoveVariant = (index: number) => {
    if (variants.length <= 1) return;
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleVariantChange = (index: number, field: keyof VariantForm, value: string | number | boolean) => {
    const updated = [...variants];
    (updated[index] as unknown as Record<string, unknown>)[field] = value;
    setVariants(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          slug: slug || undefined,
          category,
          description,
          images,
          shelfLifeDays,
          variants,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to create product');
      }

      router.push('/admin/products');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create product');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">New Product</h1>
        <Button variant="ghost" onClick={() => router.back()}>← Back</Button>
      </div>

      {error && (
        <div className="p-3 mb-4 text-sm text-red-600 bg-red-50 rounded-md">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
        <Card>
          <CardHeader><CardTitle className="text-lg">Basic Info</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <BilingualEditor label="Product Name" value={name} onChange={setName} required />
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Slug</label>
              <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="auto-generated from English name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 border border-border rounded-lg text-sm">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <BilingualEditor label="Description" value={description} onChange={setDescription} textarea rows={4} />
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Shelf Life (days)</label>
              <Input type="number" value={shelfLifeDays} onChange={(e) => setShelfLifeDays(Number(e.target.value))} />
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
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Variants</CardTitle>
              <Button type="button" variant="ghost" size="sm" onClick={handleAddVariant}>+ Add Variant</Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {variants.map((v, i) => (
              <div key={i} className="border border-border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-foreground">Variant {i + 1}</span>
                  {variants.length > 1 && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => handleRemoveVariant(i)} className="text-red-500 hover:text-red-600">Remove</Button>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">Size</label>
                    <select value={v.size} onChange={(e) => handleVariantChange(i, 'size', e.target.value)} className="w-full px-2 py-1.5 border rounded text-sm">
                      <option value="SMALL">Small</option><option value="MEDIUM">Medium</option><option value="LARGE">Large</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">Price (paise)</label>
                    <Input type="number" value={v.pricePaise} onChange={(e) => handleVariantChange(i, 'pricePaise', Number(e.target.value))} />
                  </div>
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">Capacity (ml)</label>
                    <Input type="number" value={v.capacityMl} onChange={(e) => handleVariantChange(i, 'capacityMl', Number(e.target.value))} />
                  </div>
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">Weight (g)</label>
                    <Input type="number" value={v.weightG} onChange={(e) => handleVariantChange(i, 'weightG', Number(e.target.value))} />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">Height (mm)</label>
                    <Input type="number" value={v.heightMm} onChange={(e) => handleVariantChange(i, 'heightMm', Number(e.target.value))} />
                  </div>
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">Top Dia (mm)</label>
                    <Input type="number" value={v.topDiameterMm} onChange={(e) => handleVariantChange(i, 'topDiameterMm', Number(e.target.value))} />
                  </div>
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">Bottom Dia (mm)</label>
                    <Input type="number" value={v.bottomDiameterMm} onChange={(e) => handleVariantChange(i, 'bottomDiameterMm', Number(e.target.value))} />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={v.inStock} onChange={(e) => handleVariantChange(i, 'inStock', e.target.checked)} className="rounded" />
                  In Stock
                </label>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button type="submit" disabled={saving}>{saving ? 'Creating...' : 'Create Product'}</Button>
          <Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}
