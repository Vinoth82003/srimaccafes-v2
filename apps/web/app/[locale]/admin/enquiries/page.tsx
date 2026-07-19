'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

interface Enquiry {
  id: string;
  name: string;
  contactNumber: string;
  email: string;
  businessDetails: string | null;
  status: string;
  createdAt: string;
  handledBy: string | null;
}

function getStatusColor(status: string) {
  switch (status) {
    case 'NEW': return 'info';
    case 'CONTACTED': return 'warning';
    case 'ACCOUNT_CREATED': return 'success';
    case 'DECLINED': return 'error';
    default: return 'default';
  }
}

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    const url = filter === 'ALL'
      ? '/api/admin/enquiries'
      : `/api/admin/enquiries?status=${filter}`;

    fetch(url)
      .then((r) => r.json())
      .then((data) => setEnquiries(data.enquiries || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filter]);

  if (loading) {
    return <div className="text-center py-12 text-muted-foreground">Loading enquiries...</div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">Enquiries</h1>
        <div className="flex gap-2">
          {['ALL', 'NEW', 'CONTACTED', 'ACCOUNT_CREATED', 'DECLINED'].map((s) => (
            <button
              key={s}
              onClick={() => { setFilter(s); setLoading(true); }}
              className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors ${
                filter === s
                  ? 'bg-primary text-white'
                  : 'bg-muted text-muted-foreground hover:bg-muted'
              }`}
            >
              {s === 'ALL' ? 'All' : s.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {enquiries.length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-8 text-center text-muted-foreground">
          No enquiries found.
        </div>
      ) : (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="text-left text-sm text-muted-foreground border-b border-border">
                <th className="px-6 py-3 font-medium">Business</th>
                <th className="px-6 py-3 font-medium">Contact</th>
                <th className="px-6 py-3 font-medium">Email</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {enquiries.map((enquiry) => (
                <tr key={enquiry.id} className="hover:bg-accent">
                  <td className="px-6 py-3">
                    <Link
                      href={`/admin/enquiries/${enquiry.id}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {enquiry.name}
                    </Link>
                  </td>
                  <td className="px-6 py-3 text-sm text-muted-foreground">{enquiry.contactNumber}</td>
                  <td className="px-6 py-3 text-sm text-muted-foreground">{enquiry.email}</td>
                  <td className="px-6 py-3">
                    <Badge variant={getStatusColor(enquiry.status) as 'default' | 'success' | 'error' | 'warning' | 'info'}>
                      {enquiry.status.replace('_', ' ')}
                    </Badge>
                  </td>
                  <td className="px-6 py-3 text-sm text-muted-foreground">
                    {new Date(enquiry.createdAt).toLocaleDateString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
