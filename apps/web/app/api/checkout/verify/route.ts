import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { razorpayHelpers } from '@/lib/razorpay';
import { notifications } from '@/lib/notifications';
import { z } from 'zod';

const verifySchema = z.object({
  orderId: z.string(),
  razorpayOrderId: z.string(),
  razorpayPaymentId: z.string(),
  razorpaySignature: z.string(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const parsed = verifySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = parsed.data;

    // Verify signature
    const isValid = await razorpayHelpers.verifyPaymentSignature({
      orderId: razorpayOrderId,
      paymentId: razorpayPaymentId,
      signature: razorpaySignature,
    });

    if (!isValid) {
      return NextResponse.json({ error: 'Payment verification failed' }, { status: 400 });
    }

    // Verify order belongs to user and update
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { user: { select: { name: true, email: true, phone: true, preferredLang: true } } },
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (order.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (order.paymentStatus === 'PAID') {
      return NextResponse.json({ success: true, message: 'Already processed' });
    }

    await prisma.order.update({
      where: { id: orderId },
      data: {
        paymentStatus: 'PAID',
        razorpayOrderId,
        razorpayPaymentId,
        status: 'CONFIRMED',
        statusHistory: {
          push: [
            {
              status: 'CONFIRMED',
              at: new Date().toISOString(),
              note: `Payment verified: ${razorpayPaymentId}`,
            },
          ],
        },
      },
    });

    // Send order placed + confirmed notifications (fire-and-forget)
    notifications.sendOrderPlaced({
      orderId: order.id,
      orderNumber: order.orderNumber,
      customerName: order.user.name || 'Customer',
      customerEmail: order.user.email,
      customerPhone: order.user.phone,
      totalPaise: order.totalPaise,
      paymentMethod: 'Razorpay',
      status: 'CONFIRMED',
      locale: order.user.preferredLang === 'TA' ? 'ta' : 'en',
    }).catch((err) => console.error('Notification error:', err));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
