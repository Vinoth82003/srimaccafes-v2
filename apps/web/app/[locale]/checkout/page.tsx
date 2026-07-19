'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CartSummary } from '@/components/cart/cart-summary';
import { RazorpayButton } from '@/components/checkout/razorpay-button';

interface CheckoutPageProps {
  params: Promise<{ locale: string }>;
}

type CheckoutCartItem = {
  id: string;
  productId: string;
  variantId: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    slug: string;
    images: string[];
    category: string;
  };
  variant: {
    id: string;
    size: string;
    pricePaise: number;
    inStock: boolean;
  };
  subtotal: number;
};

type CheckoutCartData = {
  items: CheckoutCartItem[];
  subtotal: number;
  itemCount: number;
};

type ShippingRateData = {
  zone: string;
  ratePaise: number;
  codSurchargePaise: number;
  totalShippingPaise: number;
  estimatedDays: string;
} | null;

export default function CheckoutPage({ params }: CheckoutPageProps) {
  const router = useRouter();
  const [locale, setLocale] = useState('en');
  const [cart, setCart] = useState<CheckoutCartData | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [razorpayData, setRazorpayData] = useState<{ orderId: string; razorpayOrderId: string; totalPaise: number } | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [address, setAddress] = useState({
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
    phone: '',
  });
  const [shippingRate, setShippingRate] = useState<ShippingRateData>(null);
  const [shippingLoading, setShippingLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    try {
      const response = await fetch('/api/cart');
      const data = await response.json();
      setCart(data);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchShippingRate = useCallback(async (pincode: string, state: string) => {
    if (pincode.length !== 6 || !state) {
      setShippingRate(null);
      return;
    }
    setShippingLoading(true);
    try {
      const res = await fetch('/api/shipping/rates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pincode, state, paymentMethod: paymentMethod === 'razorpay' ? 'RAZORPAY' : 'COD' }),
      });
      if (res.ok) {
        const data = await res.json();
        setShippingRate(data);
      } else {
        setShippingRate(null);
      }
    } catch {
      setShippingRate(null);
    } finally {
      setShippingLoading(false);
    }
  }, [paymentMethod]);

  useEffect(() => {
    let active = true;
    params.then((p) => {
      if (active) setLocale(p.locale);
    });
    void fetchCart(); // eslint-disable-line react-hooks/set-state-in-effect
    return () => { active = false; };
  }, [params, fetchCart]);

  const handleCheckout = async () => {
    if (!cart) return;

    setProcessing(true);
    setPaymentError(null);

    try {
      const response = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.items.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
          })),
          shippingAddress: address,
          paymentMethod: paymentMethod === 'razorpay' ? 'RAZORPAY' : 'COD',
          idempotencyKey: crypto.randomUUID(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create order');
      }

      if (paymentMethod === 'razorpay') {
        setRazorpayData({
          orderId: data.orderId,
          razorpayOrderId: data.razorpayOrderId,
          totalPaise: data.totalPaise,
        });
      } else {
        router.push('/checkout/success?orderId=' + data.orderId);
      }
    } catch (error) {
      console.error('Checkout error:', error);
      setPaymentError(error instanceof Error ? error.message : 'Failed to process checkout');
    } finally {
      setProcessing(false);
    }
  };

  const handlePaymentSuccess = async (paymentId: string, signature: string) => {
    if (!razorpayData) return;

    try {
      const res = await fetch('/api/checkout/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: razorpayData.orderId,
          razorpayOrderId: razorpayData.razorpayOrderId,
          razorpayPaymentId: paymentId,
          razorpaySignature: signature,
        }),
      });

      if (res.ok) {
        router.push('/checkout/success?orderId=' + razorpayData.orderId);
      } else {
        setPaymentError('Payment verification failed. Please contact support.');
      }
    } catch {
      setPaymentError('Payment verification failed. Please contact support.');
    }
  };

  const handlePaymentFailure = (error: string) => {
    setPaymentError(`Payment failed: ${error}`);
  };

  const content = {
    en: {
      title: 'Checkout',
      shippingAddress: 'Shipping Address',
      paymentMethod: 'Payment Method',
      razorpay: 'Online Payment (Razorpay)',
      cod: 'Cash on Delivery',
      placeOrder: 'Place Order',
      processing: 'Processing...',
      line1: 'Address Line 1',
      line2: 'Address Line 2',
      city: 'City',
      state: 'State',
      pincode: 'Pincode',
      phone: 'Phone Number',
    },
    ta: {
      title: 'செக்அவுட்',
      shippingAddress: 'ஷிப்பிங் முகவரி',
      paymentMethod: 'பணம் செலுத்தும் முறை',
      razorpay: 'ஆன்லைன் பணம் செலுத்துதல் (Razorpay)',
      cod: 'டெலிவரியில் பணம் செலுத்துதல்',
      placeOrder: 'ஆர்டர் செய்',
      processing: 'செயலாக்கப்படுகிறது...',
      line1: 'முகவரி வரி 1',
      line2: 'முகவரி வரி 2',
      city: 'நகரம்',
      state: 'மாநிலம்',
      pincode: 'பின்கோடு',
      phone: 'தொலைபேசி எண்',
    },
  };

  const t = content[locale as 'en' | 'ta'] || content.en;

  if (loading) {
    return (
      <div className="min-h-screen bg-muted py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-12">Loading...</div>
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    router.push('/cart');
    return null;
  }

  const stepLabels = {
    en: { address: 'Address', payment: 'Payment', confirm: 'Confirm' },
    ta: { address: 'முகவரி', payment: 'பணம்', confirm: 'உறுதிப்படுத்தல்' },
  };
  const steps = stepLabels[locale as 'en' | 'ta'] || stepLabels.en;
  const currentStep = razorpayData ? 2 : 0;

  return (
    <div className="min-h-screen bg-muted py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-foreground font-display mb-8">
          {t.title}
        </h1>

        {/* Checkout Progress Steps */}
        <nav aria-label="Checkout progress" className="mb-8">
          <ol className="flex items-center justify-center gap-0">
            {([0, 1, 2] as const).map((idx) => {
              const label = idx === 0 ? steps.address : idx === 1 ? steps.payment : steps.confirm;
              const isComplete = currentStep > idx;
              const isCurrent = currentStep === idx;
              return (
                <li key={idx} className="flex items-center">
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold transition-colors ${
                        isComplete
                          ? 'bg-primary-600 text-white'
                          : isCurrent
                            ? 'bg-primary-100 text-primary-700 ring-2 ring-primary-600'
                            : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {isComplete ? '✓' : idx + 1}
                    </span>
                    <span
                      className={`text-sm font-medium hidden sm:inline ${
                        isCurrent ? 'text-primary-700' : isComplete ? 'text-primary-600' : 'text-muted-foreground'
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                  {idx < 2 && (
                    <div
                      className={`w-12 sm:w-20 h-0.5 mx-2 ${
                        isComplete ? 'bg-primary-600' : 'bg-muted'
                      }`}
                    />
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping Address */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t.shippingAddress}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    {t.line1}
                  </label>
                  <Input
                    value={address.line1}
                    onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                    placeholder="123 Main St"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    {t.line2}
                  </label>
                  <Input
                    value={address.line2}
                    onChange={(e) => setAddress({ ...address, line2: e.target.value })}
                    placeholder="Apartment, suite, etc."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      {t.city}
                    </label>
                    <Input
                      value={address.city}
                      onChange={(e) => setAddress({ ...address, city: e.target.value })}
                      placeholder="Chennai"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      {t.state}
                    </label>
                    <Input
                      value={address.state}
                      onChange={(e) => setAddress({ ...address, state: e.target.value })}
                      placeholder="Tamil Nadu"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      {t.pincode}
                    </label>
                    <Input
                      value={address.pincode}
                      onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                      onBlur={() => {
                        if (address.pincode.length === 6 && address.state) {
                          void fetchShippingRate(address.pincode, address.state);
                        }
                      }}
                      placeholder="600001"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      {t.phone}
                    </label>
                    <Input
                      value={address.phone}
                      onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t.paymentMethod}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-accent">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="razorpay"
                    checked={paymentMethod === 'razorpay'}
                    onChange={() => setPaymentMethod('razorpay')}
                    className="text-primary-600"
                  />
                  <div>
                    <div className="font-medium">{t.razorpay}</div>
                    <div className="text-sm text-muted-foreground">
                      UPI, Cards, Net Banking, Wallets
                    </div>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-accent">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="text-primary-600"
                  />
                  <div>
                    <div className="font-medium">{t.cod}</div>
                    <div className="text-sm text-muted-foreground">
                      Pay when you receive your order
                    </div>
                  </div>
                </label>
              </CardContent>
            </Card>
          </div>

          {/* Summary */}
          <div>
            <CartSummary
              subtotal={cart.subtotal}
              itemCount={cart.itemCount}
              locale={locale}
              shippingPaise={
                paymentMethod === 'razorpay'
                  ? 0
                  : (shippingRate?.totalShippingPaise ?? null)
              }
              estimatedDays={shippingRate?.estimatedDays ?? null}
              shippingLoading={paymentMethod === 'razorpay' ? false : shippingLoading}
            />
            <div className="mt-6 space-y-3">
              {paymentError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                  {paymentError}
                </div>
              )}

              {razorpayData ? (
                <RazorpayButton
                  totalPaise={razorpayData.totalPaise}
                  orderId={razorpayData.orderId}
                  razorpayOrderId={razorpayData.razorpayOrderId}
                  onPaymentSuccess={handlePaymentSuccess}
                  onPaymentFailure={handlePaymentFailure}
                />
              ) : (
                <Button
                  onClick={handleCheckout}
                  disabled={processing}
                  className="w-full"
                  size="lg"
                >
                  {processing ? t.processing : t.placeOrder}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
