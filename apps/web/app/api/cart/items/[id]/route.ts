import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { redis } from '@/lib/redis';

function getSessionId(request: NextRequest): string {
  const cookie = request.cookies.get('session_id');
  return cookie?.value || crypto.randomUUID();
}

async function getCartResponse(request: NextRequest) {
  const session = await auth();
  const sessionId = getSessionId(request);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let cartItems: any[] = [];

  if (session?.user?.id) {
    const rawItems = await prisma.cartItem.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
    });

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
    const cartKey = `cart:guest:${sessionId}`;
    const cartData = await redis.get(cartKey);
    cartItems = cartData ? JSON.parse(cartData) : [];
  }

  const transformedItems = cartItems.map((item: Record<string, unknown>) => ({
    id: item.id,
    productId: item.productId,
    variantId: item.variantId,
    quantity: item.quantity,
    product: item.product,
    variant: item.variant,
    subtotal: ((item.variant as Record<string, unknown>)?.pricePaise as number) * (item.quantity as number),
  }));

  const subtotal = transformedItems.reduce((sum: number, item: Record<string, unknown>) => sum + (item.subtotal as number), 0);
  const itemCount = transformedItems.reduce((sum: number, item: Record<string, unknown>) => sum + (item.quantity as number), 0);

  return NextResponse.json({
    items: transformedItems,
    subtotal,
    itemCount,
    sessionId,
  });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    const sessionId = getSessionId(request);
    const body = await request.json();

    const { quantity } = body;

    if (!quantity || quantity < 1) {
      return NextResponse.json(
        { error: 'Quantity must be at least 1' },
        { status: 400 }
      );
    }

    if (session?.user?.id) {
      const item = await prisma.cartItem.findFirst({
        where: {
          id,
          userId: session.user.id,
        },
      });

      if (!item) {
        return NextResponse.json(
          { error: 'Cart item not found' },
          { status: 404 }
        );
      }

      await prisma.cartItem.update({
        where: { id },
        data: { quantity },
      });
    } else {
      const cartKey = `cart:guest:${sessionId}`;
      const cartData = await redis.get(cartKey);

      if (!cartData) {
        return NextResponse.json(
          { error: 'Cart not found' },
          { status: 404 }
        );
      }

      const cart = JSON.parse(cartData);
      const itemIndex = cart.findIndex((item: Record<string, unknown>) => item.id === id);

      if (itemIndex < 0) {
        return NextResponse.json(
          { error: 'Cart item not found' },
          { status: 404 }
        );
      }

      cart[itemIndex].quantity = quantity;
      await redis.setEx(cartKey, 604800, JSON.stringify(cart));
    }

    return getCartResponse(request);
  } catch (error) {
    console.error('Cart update error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    const sessionId = getSessionId(request);

    if (session?.user?.id) {
      const item = await prisma.cartItem.findFirst({
        where: {
          id,
          userId: session.user.id,
        },
      });

      if (!item) {
        return NextResponse.json(
          { error: 'Cart item not found' },
          { status: 404 }
        );
      }

      await prisma.cartItem.delete({
        where: { id },
      });
    } else {
      const cartKey = `cart:guest:${sessionId}`;
      const cartData = await redis.get(cartKey);

      if (!cartData) {
        return NextResponse.json(
          { error: 'Cart not found' },
          { status: 404 }
        );
      }

      const cart = JSON.parse(cartData);
      const filteredCart = cart.filter((item: Record<string, unknown>) => item.id !== id);
      await redis.setEx(cartKey, 604800, JSON.stringify(filteredCart));
    }

    return getCartResponse(request);
  } catch (error) {
    console.error('Cart delete error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
