import { prisma } from '../lib/prisma';

export async function cleanupExpiredCarts(): Promise<void> {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const result = await prisma.cartItem.deleteMany({
      where: {
        createdAt: { lt: thirtyDaysAgo },
        userId: null,
      },
    });

    console.log(`Cleanup: removed ${result.count} expired guest cart items`);
  } catch (error) {
    console.error('Cart cleanup error:', error);
  }
}

export async function cleanupStaleSessions(): Promise<void> {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const result = await prisma.notification.deleteMany({
      where: {
        createdAt: { lt: sevenDaysAgo },
        sentAt: null,
      },
    });

    console.log(`Cleanup: removed ${result.count} unsent notifications`);
  } catch (error) {
    console.error('Session cleanup error:', error);
  }
}
