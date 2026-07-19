import Razorpay from 'razorpay';
import { env } from '../config/env';

// Initialize Razorpay instance
const razorpay = new Razorpay({
  key_id: env.razorpayKeyId || process.env.RAZORPAY_KEY_ID,
  key_secret: env.razorpayKeySecret || process.env.RAZORPAY_KEY_SECRET,
});

// Helper functions for Razorpay operations
export const razorpayHelpers = {
  // Create a Razorpay order
  async createOrder(options: {
    amount: number; // Amount in paise
    currency?: string;
    receipt?: string;
    notes?: Record<string, string>;
  }) {
    return await razorpay.orders.create({
      amount: options.amount,
      currency: options.currency || 'INR',
      receipt: options.receipt,
      notes: options.notes,
    });
  },

  // Fetch payment details
  async fetchPayment(paymentId: string) {
    return await razorpay.payments.fetch(paymentId);
  },

  // Verify payment signature
  async verifyPaymentSignature({
    orderId,
    paymentId,
    signature,
  }: {
    orderId: string;
    paymentId: string;
    signature: string;
  }) {
    const crypto = await import('crypto');
    const secret = env.razorpayKeySecret || process.env.RAZORPAY_KEY_SECRET;
    const generatedSignature = crypto
      .createHmac('sha256', secret!)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');
    
    return generatedSignature === signature;
  },

  // Capture a payment
  async capturePayment(paymentId: string, amount: number, currency: string = 'INR') {
    return await razorpay.payments.capture(paymentId, amount, currency);
  },

  // Refund a payment
  async refundPayment(paymentId: string, options: {
    amount?: number;
    notes?: Record<string, string>;
  } = {}) {
    return await razorpay.payments.refund(paymentId, options);
  },

  // Get public key for client-side use
  getPublicKey() {
    return env.publicRazorpayKeyId;
  },

  // Convert rupees to paise
  rupeesToPaise(rupees: number) {
    return Math.round(rupees * 100);
  },

  // Convert paise to rupees
  paiseToRupees(paise: number) {
    return paise / 100;
  },
};

export default razorpay;