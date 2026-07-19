import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { redis } from '@/lib/redis';

function getSessionId(request: NextRequest): string {
  const cookie = request.cookies.get('session_id');
  return cookie?.value || crypto.randomUUID();
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    const sessionId = getSessionId(request);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let cartItems: any[] = [];

    if (session?.user?.id) {
      // Logged-in user: fetch from DB
      const rawItems = await prisma.cartItem.findMany({
        where: { userId: session.user.id },
        orderBy: { createdAt: 'desc' },
      });

      // Fetch related product and variant data
      for (const item of rawItems) {
        const product = await prisma.product.findUnique({
          where: { id: item.productId },
          select: { id: true, name: true, slug: true, images: true, category: true },
        });
        const variant = await prisma.productVariant.findUnique({
          where: { id: item.variantId },
          select: { id: true, size: true, pricePaise: true, inStock: true },
        });
        cartItems.push({ ...item, product, variant });
      }
    } else {
      // Guest: fetch from Redis
      const cartKey = `cart:guest:${sessionId}`;
      const cartData = await redis.get(cartKey);
      cartItems = cartData ? JSON.parse(cartData) : [];
    }

    // Transform cart items
    const transformedItems = cartItems.map((item: Record<string, unknown>) => ({
      id: item.id,
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
      product: item.product,
      variant: item.variant,
      subtotal: ((item.variant as Record<string, unknown>)?.pricePaise as number) * (item.quantity as number),
    }));

    // Calculate totals
    const subtotal = transformedItems.reduce((sum: number, item: Record<string, unknown>) => sum + (item.subtotal as number), 0);
    const itemCount = transformedItems.reduce((sum: number, item: Record<string, unknown>) => sum + (item.quantity as number), 0);

    return NextResponse.json({
      items: transformedItems,
      subtotal,
      itemCount,
      sessionId,
    });
  } catch (error) {
    console.error('Cart fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
