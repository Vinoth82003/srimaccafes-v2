'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BilingualEditor } from '@/components/admin/bilingual-editor';

type CMSPageDetail = {
  id: string;
  key: string;
  content: Record<string, unknown>;
};

export default function CMSEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [page, setPage] = useState<CMSPageDetail | null>(null);
  const [content, setContent] = useState({ en: '', ta: '' });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchPage = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/cms/${id}`);
      if (res.ok) {
        const data: CMSPageDetail = await res.json();
        setPage(data);
        const c = data.content as Record<string, unknown>;
        setContent({ en: (c.en as string) || '', ta: (c.ta as string) || '' });
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchPage(); }, [fetchPage]); // eslint-disable-line react-hooks/set-state-in-effect

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/cms/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      if (res.ok) router.push('/admin/cms');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="py-12 text-center text-muted-foreground">Loading...</div>;
  if (!page) return <div className="py-12 text-center text-muted-foreground">Page not found</div>;

  return (
    <div className="space-y-6">
      <Link href="/admin/cms" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to CMS
      </Link>

      <div className="bg-card rounded-lg border border-border p-6 space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Edit: {page.key}</h2>
          <p className="text-xs text-muted-foreground font-mono mt-1">/{page.key}</p>
        </div>

        <BilingualEditor
          label="Content"
          value={content}
          onChange={setContent}
          textarea
        />

        <div className="flex gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <Link href="/admin/cms" className="px-4 py-2 border border-border rounded-lg text-sm text-muted-foreground hover:bg-accent">
            Cancel
          </Link>
        </div>
      </div>
    </div>
  );
}
