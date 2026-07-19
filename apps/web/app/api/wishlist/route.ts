import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { z } from 'zod';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const wishlistItems = await prisma.wishlistItem.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        productId: true,
        variantId: true,
        createdAt: true,
      },
    });

    // Fetch product details for each wishlist item
    const productIds = wishlistItems.map((item) => item.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, active: true },
      select: {
        id: true,
        name: true,
        slug: true,
        images: true,
        category: true,
        variants: {
          select: {
            id: true,
            size: true,
            pricePaise: true,
            inStock: true,
          },
          orderBy: { pricePaise: 'asc' },
        },
      },
    });

    const enrichedItems = wishlistItems
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          ...item,
          product,
        };
      })
      .filter(Boolean);

    return NextResponse.json({ items: enrichedItems });
  } catch (error) {
    console.error('Failed to fetch wishlist:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

const addSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const parsed = addSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { productId, variantId } = parsed.data;

    // Check if already in wishlist
    const existing = await prisma.wishlistItem.findFirst({
      where: {
        userId: session.user.id,
        productId,
        variantId: variantId || null,
      },
    });

    if (existing) {
      return NextResponse.json({ error: 'Already in wishlist' }, { status: 409 });
    }

    const item = await prisma.wishlistItem.create({
      data: {
        userId: session.user.id,
        productId,
        variantId: variantId || null,
      },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error('Failed to add to wishlist:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
