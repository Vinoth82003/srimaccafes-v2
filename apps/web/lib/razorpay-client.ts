'use client';

let razorpayScriptLoaded = false;
let razorpayScriptPromise: Promise<boolean> | null = null;

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayResponse) => void;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color?: string };
  modal?: { ondismiss?: () => void };
}

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, handler: (response: { error: { description: string } }) => void) => void;
}

export function loadRazorpayScript(): Promise<boolean> {
  if (razorpayScriptLoaded) return Promise.resolve(true);
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => {
      razorpayScriptLoaded = true;
      resolve(true);
    };
    script.onerror = () => {
      razorpayScriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
}

export function openRazorpayCheckout(options: {
  key: string;
  amount: number;
  orderId: string;
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  onSuccess: (response: RazorpayResponse) => void;
  onFailure: (error: string) => void;
  onDismiss: () => void;
}) {
  const rzp = new window.Razorpay({
    key: options.key,
    amount: options.amount,
    currency: 'INR',
    name: 'Srimaccafes',
    description: 'Order Payment',
    order_id: options.orderId,
    handler: options.onSuccess,
    prefill: {
      name: options.userName || '',
      email: options.userEmail || '',
      contact: options.userPhone || '',
    },
    theme: { color: '#1B4332' },
    modal: { ondismiss: options.onDismiss },
  });

  rzp.on('payment.failed', (response) => {
    options.onFailure(response.error.description);
  });

  rzp.open();
}
