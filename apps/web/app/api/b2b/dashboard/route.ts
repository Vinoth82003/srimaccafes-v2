import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireType } from '@/lib/api-utils';

export async function GET() {
  const auth = await requireType('B2B');
  if (auth.error) return auth.error;

  try {
    const userId = auth.user.id;

    const [orders, deliveredCount, pendingCount, user] = await Promise.all([
      prisma.order.findMany({
        where: { userId },
        select: {
          id: true,
          orderNumber: true,
          status: true,
          totalPaise: true,
          paymentMethod: true,
          paymentStatus: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      prisma.order.count({ where: { userId, status: 'DELIVERED' } }),
      prisma.order.count({
        where: {
          userId,
          status: { notIn: ['DELIVERED', 'CANCELLED'] },
        },
      }),
      prisma.user.findUnique({
        where: { id: userId },
        select: { businessName: true, gstin: true, billingAddress: true },
      }),
    ]);

    const totalSpent = orders.reduce((sum, o) => {
      if (o.paymentStatus === 'PAID') return sum + o.totalPaise;
      return sum;
    }, 0);

    return NextResponse.json({
      totalOrders: orders.length,
      totalSpent,
      pendingOrders: pendingCount,
      deliveredOrders: deliveredCount,
      recentOrders: orders.slice(0, 5),
      businessName: user?.businessName || null,
      gstin: user?.gstin || null,
      billingAddress: user?.billingAddress || null,
    });
  } catch (error) {
    console.error('B2B dashboard error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
