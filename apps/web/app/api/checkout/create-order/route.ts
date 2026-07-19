import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { razorpayHelpers } from '@/lib/razorpay';
import { redisHelpers } from '@/lib/redis';
import { getAdminConfig } from '@/lib/admin-config';
import { calculateShippingRate } from '@/lib/shipping/rates';
import { z } from 'zod';
import { checkRateLimit, CHECKOUT_RATE_LIMIT, rateLimitResponse } from '@/lib/rate-limit';

const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        variantId: z.string(),
        quantity: z.number().int().min(1),
      })
    )
    .min(1),
  shippingAddress: z.object({
    line1: z.string().min(1),
    line2: z.string().optional(),
    city: z.string().min(1),
    state: z.string().min(1),
    pincode: z.string().min(6).max(6),
    phone: z.string().min(10),
  }),
  paymentMethod: z.enum(['RAZORPAY', 'COD']),
  idempotencyKey: z.string().min(1).optional(),
});

async function generateOrderNumber(): Promise<string> {
  const date = new Date();
  const prefix = `SC${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;

  const lastOrder = await prisma.order.findFirst({
    where: { orderNumber: { startsWith: prefix } },
    orderBy: { orderNumber: 'desc' },
    select: { orderNumber: true },
  });

  if (lastOrder) {
    const lastSeq = parseInt(lastOrder.orderNumber.slice(-4), 10);
    return `${prefix}${String(lastSeq + 1).padStart(4, '0')}`;
  }

  return `${prefix}0001`;
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const ip = request.headers.get('x-forwarded-for') ?? 'unknown';
    const rate = await checkRateLimit(`checkout:${session.user.id}:${ip}`, CHECKOUT_RATE_LIMIT);
    if (!rate.allowed) {
      return NextResponse.json(rateLimitResponse(rate.retryAfterSeconds), { status: 429 });
    }

    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { items, shippingAddress, paymentMethod } = parsed.data;

    // Idempotency: block duplicate order creation on double-submit / retry.
    const lockKey = `order:lock:${session.user.id}`;
    const nonce =
      parsed.data.idempotencyKey ?? `${Date.now()}:${Math.random().toString(36).slice(2)}`;
    const acquired = await redisHelpers.setNX(lockKey, nonce, 30);
    if (!acquired) {
      return NextResponse.json(
        { error: 'A checkout is already in progress. Please wait a moment and retry.' },
        { status: 409 }
      );
    }

    try {
      // Fetch variants with product info (server is source of truth for price/stock).
      const variantIds = items.map((item) => item.variantId);
      const variants = await prisma.productVariant.findMany({
        where: { id: { in: variantIds } },
        include: { product: { select: { id: true, name: true, category: true, images: true } } },
      });

      if (variants.length !== items.length) {
        return NextResponse.json({ error: 'Some variants not found' }, { status: 400 });
      }

      const quantityFor = new Map(items.map((i) => [i.variantId, i.quantity]));
      const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);

      // Calculate totals from server-side prices.
      let subtotalPaise = 0;
      const orderItems = items.map((item) => {
        const variant = variants.find((v) => v.id === item.variantId)!;
        const unitPrice = variant.pricePaise;
        const lineTotal = unitPrice * item.quantity;
        subtotalPaise += lineTotal;

        return {
          variantId: variant.id,
          productId: variant.product.id,
          nameSnapshot: variant.product.name,
          category: variant.product.category,
          imageSnapshot: variant.product.images[0] || '',
          size: variant.size,
          unitPricePaise: unitPrice,
          quantity: item.quantity,
          inkColors: [] as string[],
        };
      });

      // Config-driven surcharge: apply when total quantity is below the admin threshold.
      const config = await getAdminConfig();
      const smallOrderSurchargePaise =
        totalQuantity < config.smallOrderThresholdUnits ? config.smallOrderSurchargePaise : 0;

      // moqApplied = order meets the configured minimum order quantity.
      const moqApplied = totalQuantity >= config.moqUnits;

      // Shipping is server-authoritative:
      //   - RAZORPAY (online) → free shipping
      //   - COD → calculated by delivery address (zone-based)
      const shippingPaise =
        paymentMethod === 'RAZORPAY'
          ? 0
          : (() => {
              const rate = calculateShippingRate(
                shippingAddress.pincode,
                shippingAddress.state,
                'COD'
              );
              return rate.ratePaise + rate.codSurchargePaise;
            })();

      const totalPaise = subtotalPaise + shippingPaise + smallOrderSurchargePaise;

      // Reserve stock inside a transaction; fail the order if anything is over-sold.
      await prisma.$transaction([
        ...variants.map((variant) => {
          const qty = quantityFor.get(variant.id)!;
          return prisma.productVariant.updateMany({
            where: { id: variant.id, inStock: true },
            data:
              variant.stockQty > 0
                ? {
                    stockQty: { decrement: Math.min(qty, variant.stockQty) },
                    inStock: variant.stockQty - qty <= 0 ? false : undefined,
                  }
                : {},
          });
        }),
      ]);

      const orderNumber = await generateOrderNumber();

      const order = await prisma.order.create({
        data: {
          orderNumber,
          userId: session.user.id,
          userType: session.user.type as 'B2C' | 'B2B' | 'ADMIN',
          items: orderItems as unknown as Prisma.InputJsonValue[],
          status: 'PLACED',
          statusHistory: [
            {
              status: 'PLACED',
              at: new Date().toISOString(),
              note: 'Order placed by customer',
            },
          ],
          shippingAddress: shippingAddress as unknown as Prisma.InputJsonValue,
          moqApplied,
          smallOrderSurchargePaise,
          subtotalPaise,
          shippingPaise,
          totalPaise,
          paymentMethod,
          paymentStatus: paymentMethod === 'COD' ? 'PENDING' : 'PENDING',
        },
      });

      // Clear user's cart.
      await prisma.cartItem.deleteMany({
        where: { userId: session.user.id },
      });

      // Create Razorpay order for online payments only.
      let razorpayOrderId: string | undefined;
      if (paymentMethod === 'RAZORPAY') {
        const rzpOrder = await razorpayHelpers.createOrder({
          amount: totalPaise,
          receipt: orderNumber,
          notes: { orderId: order.id },
        });
        razorpayOrderId = rzpOrder.id;
      }

      return NextResponse.json({
        orderId: order.id,
        orderNumber: order.orderNumber,
        totalPaise: order.totalPaise,
        paymentMethod: order.paymentMethod,
        razorpayOrderId,
      });
    } finally {
      // Release the per-user lock so the customer can check out again.
      await redisHelpers.del(lockKey);
    }
  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
