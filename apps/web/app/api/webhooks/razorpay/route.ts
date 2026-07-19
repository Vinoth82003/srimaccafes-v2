import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { env } from '@/config/env';
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const body = await request.text();
    const signature = request.headers.get('x-razorpay-signature');

    if (!signature) {
      return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
    }

    // Verify webhook signature using HMAC
    const expectedSignature = crypto
      .createHmac('sha256', env.razorpayWebhookSecret)
      .update(body)
      .digest('hex');

    if (expectedSignature !== signature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const event = JSON.parse(body);

    switch (event.event) {
      case 'payment.captured': {
        const payment = event.payload.payment.entity;
        const orderId = payment.notes?.orderId;

        if (orderId) {
          await prisma.order.update({
            where: { id: orderId },
            data: {
              paymentStatus: 'PAID',
              razorpayPaymentId: payment.id,
              status: 'CONFIRMED',
              statusHistory: {
                push: [
                  {
                    status: 'CONFIRMED',
                    at: new Date().toISOString(),
                    note: `Payment captured: ${payment.id}`,
                  },
                ],
              },
            },
          });
        }
        break;
      }

      case 'payment.failed': {
        const payment = event.payload.payment.entity;
        const orderId = payment.notes?.orderId;

        if (orderId) {
          await prisma.order.update({
            where: { id: orderId },
            data: {
              paymentStatus: 'FAILED',
              status: 'CANCELLED',
              statusHistory: {
                push: [
                  {
                    status: 'CANCELLED',
                    at: new Date().toISOString(),
                    note: `Payment failed: ${payment.error_description || 'Unknown error'}`,
                  },
                ],
              },
            },
          });
        }
        break;
      }

      case 'refund.created': {
        const refund = event.payload.refund.entity;
        const paymentId = refund.payment_id;

        // Find order by razorpayPaymentId
        const order = await prisma.order.findFirst({
          where: { razorpayPaymentId: paymentId },
        });

        if (order) {
          await prisma.order.update({
            where: { id: order.id },
            data: {
              paymentStatus: 'REFUNDED',
              statusHistory: {
                push: [
                  {
                    status: order.status,
                    at: new Date().toISOString(),
                    note: `Refund created: ${refund.id}`,
                  },
                ],
              },
            },
          });
        }
        break;
      }

      default:
        // Unhandled event type
        break;
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Razorpay webhook error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
