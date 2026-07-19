'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface EnquiryDetail {
  id: string;
  name: string;
  contactNumber: string;
  email: string;
  businessDetails: string | null;
  status: string;
  createdAt: string;
}

export default function AdminEnquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [enquiry, setEnquiry] = useState<EnquiryDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetch(`/api/admin/enquiries/${id}`)
      .then((r) => r.json())
      .then(setEnquiry)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const updateStatus = async (status: string) => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setEnquiry((prev) => (prev ? { ...prev, status } : null));
      }
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="text-center py-12 text-muted-foreground">Loading...</div>;
  if (!enquiry) return <div className="text-center py-12 text-muted-foreground">Enquiry not found</div>;

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/enquiries" className="text-muted-foreground hover:text-foreground">
          &larr; Back
        </Link>
        <h1 className="text-2xl font-bold text-foreground">Enquiry Detail</h1>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{enquiry.name}</CardTitle>
            <Badge variant={
              enquiry.status === 'NEW' ? 'info'
              : enquiry.status === 'CONTACTED' ? 'warning'
              : enquiry.status === 'ACCOUNT_CREATED' ? 'success'
              : 'error'
            }>
              {enquiry.status.replace('_', ' ')}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Contact</p>
              <p className="font-medium">{enquiry.contactNumber}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium">{enquiry.email}</p>
            </div>
          </div>

          {enquiry.businessDetails && (
            <div>
              <p className="text-sm text-muted-foreground">Business Details</p>
              <p className="whitespace-pre-wrap">{enquiry.businessDetails}</p>
            </div>
          )}

          <div>
            <p className="text-sm text-muted-foreground">Submitted</p>
            <p>{new Date(enquiry.createdAt).toLocaleString('en-IN')}</p>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="text-sm font-medium text-foreground mb-3">Update Status</p>
            <div className="flex gap-2">
              {['CONTACTED', 'ACCOUNT_CREATED', 'DECLINED'].map((status) => (
                <Button
                  key={status}
                  variant={enquiry.status === status ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => updateStatus(status)}
                  disabled={updating || enquiry.status === status}
                >
                  {status.replace('_', ' ')}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
