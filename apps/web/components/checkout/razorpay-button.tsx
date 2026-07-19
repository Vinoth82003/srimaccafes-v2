'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { loadRazorpayScript, openRazorpayCheckout } from '@/lib/razorpay-client';

type Props = {
  totalPaise: number;
  orderId: string;
  razorpayOrderId: string;
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  onPaymentSuccess: (paymentId: string, signature: string) => void;
  onPaymentFailure: (error: string) => void;
  disabled?: boolean;
};

export function RazorpayButton({
  totalPaise,
  razorpayOrderId,
  userName,
  userEmail,
  userPhone,
  onPaymentSuccess,
  onPaymentFailure,
  disabled,
}: Props) {
  const [sdkReady, setSdkReady] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadRazorpayScript().then(setSdkReady);
  }, []);

  const handlePay = () => {
    if (!sdkReady || !window.Razorpay) {
      onPaymentFailure('Payment SDK failed to load. Please refresh.');
      return;
    }

    setLoading(true);

    openRazorpayCheckout({
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '',
      amount: totalPaise,
      orderId: razorpayOrderId,
      userName,
      userEmail,
      userPhone,
      onSuccess: (response) => {
        setLoading(false);
        onPaymentSuccess(response.razorpay_payment_id, response.razorpay_signature);
      },
      onFailure: (error) => {
        setLoading(false);
        onPaymentFailure(error);
      },
      onDismiss: () => {
        setLoading(false);
      },
    });
  };

  return (
    <Button
      onClick={handlePay}
      disabled={disabled || loading || !sdkReady}
      className="w-full"
      size="lg"
    >
      {loading ? 'Processing...' : !sdkReady ? 'Loading payment...' : `Pay ₹${(totalPaise / 100).toLocaleString()}`}
    </Button>
  );
}
