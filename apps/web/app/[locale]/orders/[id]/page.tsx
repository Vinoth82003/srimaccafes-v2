'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Breadcrumb } from '@/components/ui/breadcrumb';

interface OrderDetailPageProps {
  params: Promise<{ locale: string; id: string }>;
}

const LOGO_CATEGORIES = ['LOGO_PRINTED', 'CUSTOM_FLAVOUR_LOGO'];

export default function OrderDetailPage({ params }: OrderDetailPageProps) {
  const [locale, setLocale] = useState('en');
  const [order, setOrder] = useState<{
    id: string;
    orderNumber: string;
    status: string;
    totalPaise: number;
    subtotalPaise: number;
    shippingPaise: number;
    smallOrderSurchargePaise: number;
    paymentMethod: string;
    paymentStatus: string;
    shippingAddress: {
      line1: string;
      line2?: string;
      city: string;
      state: string;
      pincode: string;
      phone: string;
    };
    items: Array<{
      nameSnapshot: string;
      quantity: number;
      unitPricePaise: number;
      category?: string;
      inkColors: string[];
    }>;
    statusHistory: Array<{
      status: string;
      note?: string;
      at: string;
    }>;
    createdAt: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  const [artworks, setArtworks] = useState<
    Array<{ id: string; status: string; fileUrl: string; reviewNote?: string | null; inkColors: string[] }>
  >([]);
  const [replacements, setReplacements] = useState<
    Array<{ id: string; status: string; reason: string; adminNote?: string | null }>
  >([]);

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [inkColors, setInkColors] = useState('');
  const [logoUploading, setLogoUploading] = useState(false);
  const [logoMsg, setLogoMsg] = useState<string | null>(null);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [reason, setReason] = useState('');
  const [replSubmitting, setReplSubmitting] = useState(false);
  const [replMsg, setReplMsg] = useState<string | null>(null);

  const fetchOrder = async (id: string) => {
    try {
      const response = await fetch(`/api/orders/${id}`);
      const data = await response.json();
      setOrder(data);
    } catch (error) {
      console.error('Failed to fetch order:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchExtras = async (id: string) => {
    try {
      const [logoRes, replRes] = await Promise.all([
        fetch(`/api/orders/${id}/logo`),
        fetch(`/api/orders/${id}/replacement`),
      ]);
      if (logoRes.ok) {
        const logoData = await logoRes.json();
        setArtworks(logoData.artworks || []);
      }
      if (replRes.ok) {
        const replData = await replRes.json();
        setReplacements(replData.requests || []);
      }
    } catch (error) {
      console.error('Failed to fetch order extras:', error);
    }
  };

  useEffect(() => {
    params.then((p) => {
      setLocale(p.locale);
      fetchOrder(p.id);
      fetchExtras(p.id);
    });
  }, [params]);

  const content = {
    en: {
      title: 'Order Details',
      orderNumber: 'Order',
      status: 'Status',
      total: 'Total',
      subtotal: 'Subtotal',
      shipping: 'Shipping',
      surcharge: 'Small Order Surcharge',
      payment: 'Payment',
      shippingAddress: 'Shipping Address',
      items: 'Items',
      statusHistory: 'Status History',
      free: 'Free',
      downloadInvoice: 'Download Invoice',
      logoArtwork: 'Logo Artwork',
      uploadLogo: 'Upload Logo Artwork',
      chooseLogo: 'Choose file (JPG/PNG/PDF/AI, max 10MB)',
      inkColors: 'Edible ink colors (comma separated)',
      submitLogo: 'Submit for Approval',
      logoPending: 'Pending review',
      logoApproved: 'Approved',
      logoRejected: 'Rejected',
      logoDecision: 'Decision',
      replacement: 'Request Replacement',
      replacementFor: 'Only for delivered, damaged orders. An unboxing video is required.',
      reason: 'Describe the issue',
      reasonPlaceholder: 'e.g. Cup arrived broken / printing smudged',
      uploadVideo: 'Unboxing video (required)',
      submitReplacement: 'Submit Request',
      replacementStatus: 'Replacement status',
      noReplacements: 'No replacement requests yet',
      backToOrders: 'Back to Orders',
    },
    ta: {
      title: 'ஆர்டர் விவரங்கள்',
      orderNumber: 'ஆர்டர்',
      status: 'நிலை',
      total: 'மொத்தம்',
      subtotal: 'உப-மொத்தம்',
      shipping: 'ஷிப்பிங்',
      surcharge: 'சிறிய ஆர்டர் கட்டணம்',
      payment: 'பணம் செலுத்துதல்',
      shippingAddress: 'ஷிப்பிங் முகவரி',
      items: 'பொருட்கள்',
      statusHistory: 'நிலை வரலாறு',
      free: 'இலவசம்',
      downloadInvoice: 'விலைப்பட்டியலைப் பதிவிறக்கு',
      logoArtwork: 'லோகோ கலைப்பொருள்',
      uploadLogo: 'லோகோ கலைப்பொருளைப் பதவேற்று',
      chooseLogo: 'கோப்பைத் தேர்ந்தெடு (JPG/PNG/PDF/AI, அதிகபட்சம் 10MB)',
      inkColors: 'எடிபிள் இன்க் நிறங்கள் (காற்புள்ளியால் பிரிக்கவும்)',
      submitLogo: 'ஒப்புதலுக்கு சமர்ப்பி',
      logoPending: 'மதிப்பாய்வு நிலுவையில்',
      logoApproved: 'ஒப்புதல்',
      logoRejected: 'நிராகரிக்கப்பட்டது',
      logoDecision: 'முடிவு',
      replacement: 'மாற்றீட்டைக் கோரு',
      replacementFor: 'வழங்கப்பட்ட, சேதமடைந்த ஆர்டர்களுக்கு மட்டுமே. அன்பாக்ஸிங் வீடியோ தேவை.',
      reason: 'சிக்கலை விவரி',
      reasonPlaceholder: 'எ.கா. கப் உடைந்து வந்தது / அச்சிடுதல் மங்கலானது',
      uploadVideo: 'அன்பாக்ஸிங் வீடியோ (தேவை)',
      submitReplacement: 'கோரிக்கையை சமர்ப்பி',
      replacementStatus: 'மாற்றீட்டு நிலை',
      noReplacements: 'இதுவரை மாற்றீட்டு கோரிக்கைகள் இல்லை',
      backToOrders: 'ஆர்டர்களுக்குத் திரும்பு',
    },
  };

  const t = content[locale as 'en' | 'ta'] || content.en;

  const formatPrice = (paise: number) => {
    return `₹${(paise / 100).toFixed(0)}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PLACED':
        return 'info';
      case 'CONFIRMED':
        return 'success';
      case 'SHIPPED':
        return 'info';
      case 'DELIVERED':
        return 'success';
      case 'CANCELLED':
        return 'error';
      default:
        return 'default';
    }
  };

  const isLogoOrder = !!order?.items.some((i) => LOGO_CATEGORIES.includes(i.category || ''));
  const canUploadLogo = isLogoOrder && ['PLACED', 'CONFIRMED', 'LOGO_APPROVAL_PENDING'].includes(order?.status || '');

  const handleLogoUpload = async () => {
    if (!order || !logoFile || !inkColors.trim()) {
      setLogoMsg('Please choose a file and enter at least one ink color.');
      return;
    }
    setLogoUploading(true);
    setLogoMsg(null);
    try {
      const fd = new FormData();
      fd.append('file', logoFile);
      fd.append('inkColors', JSON.stringify(inkColors.split(',').map((c) => c.trim()).filter(Boolean)));
      const res = await fetch(`/api/orders/${order.id}/logo`, { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setArtworks((prev) => [data, ...prev]);
      setLogoFile(null);
      setInkColors('');
      setLogoMsg('Artwork submitted for approval.');
    } catch (err) {
      setLogoMsg(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setLogoUploading(false);
    }
  };

  const handleReplacement = async () => {
    if (!order || !videoFile || !reason.trim()) {
      setReplMsg('An unboxing video and a reason are required.');
      return;
    }
    setReplSubmitting(true);
    setReplMsg(null);
    try {
      const fd = new FormData();
      fd.append('unboxingVideo', videoFile);
      fd.append('reason', reason);
      const res = await fetch(`/api/orders/${order.id}/replacement`, { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed');
      setReplacements((prev) => [data, ...prev]);
      setVideoFile(null);
      setReason('');
      setReplMsg('Replacement request submitted.');
    } catch (err) {
      setReplMsg(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setReplSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-muted py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-12">Loading...</div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-muted py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-12">Order not found</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumb
          items={[
            { label: 'Home', href: '/' },
            { label: 'My Orders', href: '/orders' },
            { label: order.orderNumber },
          ]}
          className="mb-6"
        />
        <div className="flex items-center gap-3 mb-8">
          <h1 className="text-3xl font-bold text-foreground font-display">
            {t.title}
          </h1>
          <Badge variant={getStatusColor(order.status) as 'default' | 'success' | 'error' | 'warning' | 'info'}>{order.status}</Badge>
        </div>

        <div className="mb-6">
          <Link
            href={`/${locale}/orders`}
            className="text-sm text-primary-600 hover:underline"
          >
            ← {t.backToOrders}
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Order Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                {t.orderNumber} #{order.orderNumber}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t.total}</span>
                <span className="font-bold text-lg">{formatPrice(order.totalPaise)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t.subtotal}</span>
                <span>{formatPrice(order.subtotalPaise)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t.shipping}</span>
                <span>{order.shippingPaise === 0 ? t.free : formatPrice(order.shippingPaise)}</span>
              </div>
              {order.smallOrderSurchargePaise > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t.surcharge}</span>
                  <span>{formatPrice(order.smallOrderSurchargePaise)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t.payment}</span>
                <span className="capitalize">{order.paymentMethod}</span>
              </div>
              {(order.status === 'DELIVERED' || order.status === 'SHIPPED') && (
                <div className="pt-2">
                  <Link
                    href={`/api/account/invoices/${order.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="secondary" className="w-full">
                      Download Invoice
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Shipping Address */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t.shippingAddress}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                {order.shippingAddress.line1}
                <br />
                {order.shippingAddress.line2 && (
                  <>
                    {order.shippingAddress.line2}
                    <br />
                  </>
                )}
                {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                {order.shippingAddress.pincode}
                <br />
                Phone: {order.shippingAddress.phone}
              </p>
            </CardContent>
          </Card>

          {/* Items */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg">{t.items}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.items.map((item, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center border-b border-border pb-4"
                  >
                    <div>
                      <p className="font-medium text-foreground">{item.nameSnapshot}</p>
                      <p className="text-sm text-muted-foreground">
                        Qty: {item.quantity} × {formatPrice(item.unitPricePaise)}
                      </p>
                      {item.inkColors.length > 0 && (
                        <p className="text-sm text-muted-foreground">
                          Ink: {item.inkColors.join(', ')}
                        </p>
                      )}
                    </div>
                    <span className="font-medium">
                      {formatPrice(item.unitPricePaise * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Status History */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg">{t.statusHistory}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.statusHistory.map((event, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-3 h-3 rounded-full ${
                        index === 0 ? 'bg-primary-600' : 'bg-muted'
                      }`} />
                      {index < order.statusHistory.length - 1 && (
                        <div className="w-0.5 h-full bg-muted" />
                      )}
                    </div>
                    <div className="pb-4">
                      <p className="font-medium text-foreground">{event.status}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(event.at).toLocaleString()}
                      </p>
                      {event.note && (
                        <p className="text-sm text-muted-foreground mt-1">{event.note}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Logo Artwork */}
          {isLogoOrder && (
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg">{t.logoArtwork}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {artworks.length > 0 && (
                  <div className="space-y-3">
                    {artworks.map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center justify-between border rounded-lg p-3"
                      >
                        <div className="flex items-center gap-3">
                          <a href={a.fileUrl} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline text-sm">
                            View file
                          </a>
                          {a.inkColors.length > 0 && (
                            <span className="text-sm text-muted-foreground">
                              Ink: {a.inkColors.join(', ')}
                            </span>
                          )}
                        </div>
                        <Badge
                          variant={
                            a.status === 'APPROVED'
                              ? 'success'
                              : a.status === 'REJECTED'
                                ? 'error'
                                : 'warning'
                          }
                        >
                          {a.status === 'APPROVED'
                            ? t.logoApproved
                            : a.status === 'REJECTED'
                              ? t.logoRejected
                              : t.logoPending}
                        </Badge>
                      </div>
                    ))}
                    {artworks[0]?.reviewNote && (
                      <p className="text-sm text-muted-foreground">
                        {t.logoDecision}: {artworks[0].reviewNote}
                      </p>
                    )}
                  </div>
                )}

                {canUploadLogo && (
                  <div className="space-y-3 border-t border-border pt-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        {t.chooseLogo}
                      </label>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf,.ai"
                        onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                        className="block w-full text-sm text-muted-foreground"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        {t.inkColors}
                      </label>
                      <input
                        value={inkColors}
                        onChange={(e) => setInkColors(e.target.value)}
                        placeholder="Red, Gold"
                        className="block w-full rounded-md border border-border px-3 py-2 text-sm"
                      />
                    </div>
                    {logoMsg && (
                      <p className="text-sm text-muted-foreground">{logoMsg}</p>
                    )}
                    <Button onClick={handleLogoUpload} disabled={logoUploading || !logoFile}>
                      {logoUploading ? 'Uploading...' : t.submitLogo}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Replacement request */}
          {order?.status === 'DELIVERED' && (
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg">{t.replacement}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{t.replacementFor}</p>

                {replacements.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-foreground">{t.replacementStatus}</p>
                    {replacements.map((r) => (
                      <div key={r.id} className="flex items-center justify-between border rounded-lg p-3">
                        <span className="text-sm text-muted-foreground">{r.reason}</span>
                        <Badge
                          variant={
                            r.status === 'APPROVED'
                              ? 'success'
                              : r.status === 'REJECTED'
                                ? 'error'
                                : 'warning'
                          }
                        >
                          {r.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-3 border-t border-border pt-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      {t.reason}
                    </label>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder={t.reasonPlaceholder}
                      rows={3}
                      className="block w-full rounded-md border border-border px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      {t.uploadVideo}
                    </label>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                      className="block w-full text-sm text-muted-foreground"
                    />
                  </div>
                  {replMsg && <p className="text-sm text-muted-foreground">{replMsg}</p>}
                  <Button onClick={handleReplacement} disabled={replSubmitting || !videoFile || !reason.trim()}>
                    {replSubmitting ? 'Submitting...' : t.submitReplacement}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
