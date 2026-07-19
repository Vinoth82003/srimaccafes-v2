import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/lib/api-utils';

export async function GET(request: NextRequest) {
  const auth = await requirePermission('view_orders');
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const type = searchParams.get('type') || '';
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const skip = (page - 1) * limit;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};
    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
      ];
    }
    if (type && (type === 'B2C' || type === 'B2B')) {
      where.type = type;
    }
    // Exclude admin users from customer list
    where.type = type && (type === 'B2C' || type === 'B2B') ? type : { in: ['B2C', 'B2B'] };

    const [customers, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          type: true,
          createdAt: true,
          _count: { select: { orders: true } },
          orders: {
            select: { totalPaise: true },
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    const enriched = customers.map((c) => ({
      ...c,
      totalOrders: c._count.orders,
      lastOrderTotal: c.orders[0]?.totalPaise ?? 0,
      _count: undefined,
      orders: undefined,
    }));

    return NextResponse.json({
      customers: enriched,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Admin customers list error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
