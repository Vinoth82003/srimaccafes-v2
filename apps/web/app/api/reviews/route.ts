import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/api-utils';
import { z } from 'zod';

const reviewSchema = z.object({
  productId: z.string(),
  orderId: z.string(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { productId, orderId, rating, comment } = parsed.data;

    // Verify order belongs to user and is delivered
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order || order.userId !== auth.user.id) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }
    if (order.status !== 'DELIVERED') {
      return NextResponse.json({ error: 'Can only review delivered orders' }, { status: 400 });
    }

    // Verify product is in the order
    const items = order.items as Array<Record<string, unknown>>;
    const hasProduct = items.some((item) => item.productId === productId);
    if (!hasProduct) {
      return NextResponse.json({ error: 'Product not in this order' }, { status: 400 });
    }

    // Check for existing review
    const existing = await prisma.review.findFirst({
      where: { userId: auth.user.id, productId, orderId },
    });
    if (existing) {
      return NextResponse.json({ error: 'You already reviewed this product from this order' }, { status: 409 });
    }

    const review = await prisma.review.create({
      data: {
        productId,
        userId: auth.user.id,
        orderId,
        rating,
        comment: comment || null,
      },
    });

    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    console.error('Review create error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
