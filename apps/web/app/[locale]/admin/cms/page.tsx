'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, FileText, Edit2 } from 'lucide-react';
import { usePrompt } from '@/components/ui/prompt-dialog';

type CMSPage = {
  id: string;
  key: string;
  updatedAt: string;
};

export default function CMSPagesPage() {
  const router = useRouter();
  const { prompt, Prompt } = usePrompt();
  const [pages, setPages] = useState<CMSPage[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/cms');
      if (res.ok) {
        const data = await res.json();
        setPages(data.pages);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPages(); }, [fetchPages]); // eslint-disable-line react-hooks/set-state-in-effect

  const handleCreate = async () => {
    const key = await prompt('Page key (lowercase, hyphens allowed, e.g., about-us, faq):', {
      required: true,
      validate: (v) => (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) ? 'Use lowercase letters, numbers, and hyphens only' : null),
    });
    if (key === null) return;
    const res = await fetch('/api/admin/cms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, content: { en: '', ta: '' } }),
    });
    if (res.ok) {
      const page = await res.json();
      router.push(`/admin/cms/${page.id}`);
    }
    fetchPages();
  };

  return (
    <div className="space-y-6">
      <Prompt />
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">CMS Pages</h1>
          <p className="text-sm text-muted-foreground">Manage static and dynamic content pages</p>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 px-4 py-2 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800"
        >
          <Plus className="h-4 w-4" /> New Page
        </button>
      </div>

      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Key</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Last Updated</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={3} className="text-center py-12 text-muted-foreground">Loading...</td></tr>
            ) : pages.length === 0 ? (
              <tr><td colSpan={3} className="text-center py-12 text-muted-foreground">No CMS pages yet</td></tr>
            ) : pages.map((p) => (
              <tr key={p.id} className="hover:bg-accent">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium text-foreground">{p.key}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{new Date(p.updatedAt).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => router.push(`/admin/cms/${p.id}`)}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs text-green-700 hover:bg-green-50 rounded"
                  >
                    <Edit2 className="h-3 w-3" /> Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
