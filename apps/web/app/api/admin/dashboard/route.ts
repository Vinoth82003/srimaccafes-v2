import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/api-utils';

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalOrders,
      ordersThisWeek,
      ordersThisMonth,
      pendingLogoReviews,
      pendingReplacements,
      newEnquiries,
      recentOrders,
      revenueWeekResult,
      revenueMonthResult,
      totalCustomers,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { createdAt: { gte: weekAgo } } }),
      prisma.order.count({ where: { createdAt: { gte: monthAgo } } }),
      prisma.logoArtwork.count({ where: { status: 'PENDING' } }),
      prisma.replacementRequest.count({ where: { status: 'SUBMITTED' } }),
      prisma.b2BEnquiry.count({ where: { status: 'NEW' } }),
      prisma.order.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: {
          id: true,
          orderNumber: true,
          status: true,
          totalPaise: true,
          paymentMethod: true,
          paymentStatus: true,
          createdAt: true,
          user: { select: { name: true, email: true } },
        },
      }),
      prisma.order.aggregate({
        where: {
          createdAt: { gte: weekAgo },
          paymentStatus: 'PAID',
        },
        _sum: { totalPaise: true },
      }),
      prisma.order.aggregate({
        where: {
          createdAt: { gte: monthAgo },
          paymentStatus: 'PAID',
        },
        _sum: { totalPaise: true },
      }),
      prisma.user.count(),
    ]);

    return NextResponse.json({
      totalOrders,
      ordersThisWeek,
      ordersThisMonth,
      revenueThisWeek: revenueWeekResult._sum.totalPaise || 0,
      revenueThisMonth: revenueMonthResult._sum.totalPaise || 0,
      pendingLogoReviews,
      pendingReplacements,
      newEnquiries,
      totalCustomers,
      recentOrders,
    });
  } catch (error) {
    console.error('Dashboard API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
