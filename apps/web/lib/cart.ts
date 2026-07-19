import { prisma } from './prisma';
import { redis } from './redis';

interface GuestCartItem {
  productId: string;
  variantId: string;
  quantity: number;
  logoArtworkId?: string | null;
  inkColors?: string[];
}

/**
 * Migrate a guest's Redis-backed cart into the authenticated user's DB cart.
 * Quantities for matching variants are merged. The guest cart is cleared afterwards.
 * Safe to call repeatedly (idempotent once the guest key is deleted).
 */
export async function mergeGuestCart(userId: string, sessionId: string): Promise<void> {
  if (!sessionId) return;

  const cartKey = `cart:guest:${sessionId}`;
  const cartData = await redis.get(cartKey);
  if (!cartData) return;

  let guestItems: GuestCartItem[];
  try {
    guestItems = JSON.parse(cartData);
  } catch {
    await redis.del(cartKey);
    return;
  }

  if (!Array.isArray(guestItems) || guestItems.length === 0) {
    await redis.del(cartKey);
    return;
  }

  for (const item of guestItems) {
    if (!item.variantId || !item.productId) continue;

    const existing = await prisma.cartItem.findFirst({
      where: { userId, variantId: item.variantId },
    });

    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + (item.quantity || 1) },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          userId,
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity || 1,
          logoArtworkId: item.logoArtworkId ?? undefined,
          inkColors: item.inkColors ?? [],
        },
      });
    }
  }

  await redis.del(cartKey);
}
