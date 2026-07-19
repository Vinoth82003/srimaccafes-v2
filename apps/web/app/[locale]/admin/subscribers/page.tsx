'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Mail,
  Search,
  Trash2,
  Send,
  Users,
  UserCheck,
  UserX,
  Loader2,
  Check,
} from 'lucide-react';

type Subscriber = {
  id: string;
  email: string;
  name: string | null;
  subscribed: boolean;
  source: string;
  subscribedAt: string;
  unsubscribedAt: string | null;
};

type Pagination = { page: number; limit: number; total: number; pages: number };

export default function AdminSubscribersPage() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Broadcast state
  const [showBroadcast, setShowBroadcast] = useState(false);
  const [broadcastSubject, setBroadcastSubject] = useState('');
  const [broadcastHeadline, setBroadcastHeadline] = useState('');
  const [broadcastBody, setBroadcastBody] = useState('');
  const [broadcastCtaText, setBroadcastCtaText] = useState('');
  const [broadcastCtaUrl, setBroadcastCtaUrl] = useState('');
  const [broadcastSending, setBroadcastSending] = useState(false);
  const [broadcastResult, setBroadcastResult] = useState<string | null>(null);

  const fetchSubscribers = useCallback(async (f: string, p: number, s: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ filter: f, page: String(p), limit: '20' });
      if (s) params.set('search', s);
      const res = await fetch(`/api/admin/subscribers?${params}`);
      if (res.ok) {
        const data = await res.json();
        setSubscribers(data.subscribers);
        setPagination(data.pagination);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => fetchSubscribers(filter, page, search), 300);
    return () => clearTimeout(t);
  }, [filter, page, search, fetchSubscribers]);

  const deleteSubscriber = async (id: string) => {
    if (!confirm('Delete this subscriber?')) return;
    const res = await fetch(`/api/admin/subscribers?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      setSubscribers((prev) => prev.filter((s) => s.id !== id));
    }
  };

  const handleBroadcast = async () => {
    if (!broadcastSubject || !broadcastHeadline || !broadcastBody) return;
    setBroadcastSending(true);
    setBroadcastResult(null);
    try {
      const res = await fetch('/api/newsletter/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: broadcastSubject,
          headline: broadcastHeadline,
          htmlBody: broadcastBody,
          ctaText: broadcastCtaText,
          ctaUrl: broadcastCtaUrl,
          locale: 'en',
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setBroadcastResult(data.message);
        setBroadcastSubject('');
        setBroadcastHeadline('');
        setBroadcastBody('');
        setBroadcastCtaText('');
        setBroadcastCtaUrl('');
        setTimeout(() => { setShowBroadcast(false); setBroadcastResult(null); }, 3000);
      } else {
        setBroadcastResult(data.error || 'Failed to send');
      }
    } catch {
      setBroadcastResult('Network error');
    } finally {
      setBroadcastSending(false);
    }
  };

  const activeCount = subscribers.filter((s) => s.subscribed).length;
  const inactiveCount = subscribers.filter((s) => !s.subscribed).length;

  return (
    <div className="space-y-6">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to admin
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Subscribers</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage newsletter subscribers and send campaigns
          </p>
        </div>
        <button
          onClick={() => setShowBroadcast(!showBroadcast)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Send className="w-4 h-4" />
          Send Campaign
        </button>
      </div>

      {/* Broadcast form */}
      {showBroadcast && (
        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <h3 className="font-semibold text-foreground">New Campaign</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Email Subject</label>
              <input
                value={broadcastSubject}
                onChange={(e) => setBroadcastSubject(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                placeholder="New flavor drop — Mango is here"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Headline</label>
              <input
                value={broadcastHeadline}
                onChange={(e) => setBroadcastHeadline(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                placeholder="Mango just landed"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Body (HTML)</label>
            <textarea
              value={broadcastBody}
              onChange={(e) => setBroadcastBody(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 font-mono"
              placeholder="<p>Our newest flavor is here...</p>"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">CTA Text (optional)</label>
              <input
                value={broadcastCtaText}
                onChange={(e) => setBroadcastCtaText(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                placeholder="Shop Now"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">CTA URL (optional)</label>
              <input
                value={broadcastCtaUrl}
                onChange={(e) => setBroadcastCtaUrl(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                placeholder="https://srimaccafes.com/products"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleBroadcast}
              disabled={broadcastSending || !broadcastSubject || !broadcastHeadline || !broadcastBody}
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium disabled:opacity-50 transition-colors"
            >
              {broadcastSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {broadcastSending ? 'Sending...' : 'Send to all subscribers'}
            </button>
            <button
              onClick={() => setShowBroadcast(false)}
              className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Cancel
            </button>
          </div>
          {broadcastResult && (
            <p className="text-sm text-green-600 flex items-center gap-1.5">
              <Check className="w-4 h-4" /> {broadcastResult}
            </p>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
            <Users className="w-4 h-4" /> Total
          </div>
          <p className="text-2xl font-bold text-foreground">{pagination?.total || 0}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
            <UserCheck className="w-4 h-4" /> Active
          </div>
          <p className="text-2xl font-bold text-green-600">{activeCount}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
            <UserX className="w-4 h-4" /> Unsubscribed
          </div>
          <p className="text-2xl font-bold text-muted-foreground">{inactiveCount}</p>
        </div>
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-2">
          {(['all', 'active', 'inactive'] as const).map((f) => (
            <button
              key={f}
              onClick={() => { setFilter(f); setPage(1); }}
              className={`px-3 py-1.5 text-sm rounded-lg ${
                filter === f
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by email..."
            className="w-full pl-9 pr-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      ) : subscribers.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Mail className="w-8 h-8 mx-auto mb-3 opacity-40" />
          No subscribers found
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Email</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Name</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Source</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Subscribed</th>
                <th className="text-right px-4 py-3 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {subscribers.map((sub) => (
                <tr key={sub.id} className="hover:bg-muted/50">
                  <td className="px-4 py-3 font-medium text-foreground">{sub.email}</td>
                  <td className="px-4 py-3 text-muted-foreground">{sub.name || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                      sub.subscribed
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {sub.subscribed ? 'Active' : 'Unsubscribed'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground capitalize">{sub.source}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(sub.subscribedAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => deleteSubscriber(sub.id)}
                      className="p-1.5 text-muted-foreground hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="px-3 py-1.5 text-sm border border-border rounded-lg disabled:opacity-40"
          >
            Prev
          </button>
          <span className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.pages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
            disabled={page >= pagination.pages}
            className="px-3 py-1.5 text-sm border border-border rounded-lg disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
