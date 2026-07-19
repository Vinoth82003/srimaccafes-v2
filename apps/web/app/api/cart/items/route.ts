import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { redis } from '@/lib/redis';

function getSessionId(request: NextRequest): string {
  const cookie = request.cookies.get('session_id');
  return cookie?.value || crypto.randomUUID();
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const sessionId = getSessionId(request);
    const body = await request.json();

    const { productId, variantId, quantity = 1, logoArtworkId, inkColors } = body;

    // Validate required fields
    if (!productId || !variantId) {
      return NextResponse.json(
        { error: 'Product ID and variant ID are required' },
        { status: 400 }
      );
    }

    // Check variant exists and is in stock
    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId },
      include: { product: true },
    });

    if (!variant) {
      return NextResponse.json(
        { error: 'Variant not found' },
        { status: 404 }
      );
    }

    if (!variant.inStock) {
      return NextResponse.json(
        { error: 'Variant is out of stock' },
        { status: 400 }
      );
    }

    // Check if logo products require artwork
    const isLogoProduct = ['LOGO_PRINTED', 'CUSTOM_FLAVOUR_LOGO'].includes(variant.product.category);
    if (isLogoProduct && !logoArtworkId) {
      return NextResponse.json(
        { error: 'Logo artwork is required for logo products' },
        { status: 400 }
      );
    }

    if (session?.user?.id) {
      // Logged-in user: add to DB
      const existingItem = await prisma.cartItem.findFirst({
        where: {
          userId: session.user.id,
          variantId,
        },
      });

      if (existingItem) {
        // Update quantity
        await prisma.cartItem.update({
          where: { id: existingItem.id },
          data: { quantity: existingItem.quantity + quantity },
        });
      } else {
        // Create new item
        await prisma.cartItem.create({
          data: {
            userId: session.user.id,
            productId,
            variantId,
            quantity,
            logoArtworkId,
            inkColors: inkColors || [],
          },
        });
      }
    } else {
      // Guest: add to Redis
      const cartKey = `cart:guest:${sessionId}`;
      const cartData = await redis.get(cartKey);
      const cart = cartData ? JSON.parse(cartData) : [];

      const existingIndex = cart.findIndex(
        (item: Record<string, unknown>) => item.variantId === variantId
      );

      if (existingIndex >= 0) {
        cart[existingIndex].quantity += quantity;
      } else {
        cart.push({
          id: crypto.randomUUID(),
          productId,
          variantId,
          quantity,
          logoArtworkId,
          inkColors: inkColors || [],
          product: {
            id: variant.product.id,
            name: variant.product.name,
            slug: variant.product.slug,
            images: variant.product.images,
            category: variant.product.category,
          },
          variant: {
            id: variant.id,
            size: variant.size,
            pricePaise: variant.pricePaise,
            inStock: variant.inStock,
          },
        });
      }

      // Store with 7-day TTL
      await redis.setEx(cartKey, 604800, JSON.stringify(cart));
    }

    // Return updated cart
    const cartKey = `cart:guest:${sessionId}`;
    const cartData = await redis.get(cartKey);
    const cart = cartData ? JSON.parse(cartData) : [];

    return NextResponse.json({
      items: cart,
      subtotal: cart.reduce((sum: number, item: Record<string, unknown>) => {
        const price = (item.variant as Record<string, unknown>)?.pricePaise as number;
        return sum + price * (item.quantity as number);
      }, 0),
      itemCount: cart.reduce((sum: number, item: Record<string, unknown>) => sum + (item.quantity as number), 0),
      sessionId,
    });
  } catch (error) {
    console.error('Cart add error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
