import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/lib/api-utils';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission('view_orders');
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const customer = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        type: true,
        createdAt: true,
        orders: {
          select: {
            id: true,
            orderNumber: true,
            status: true,
            totalPaise: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
        _count: { select: { orders: true } },
      },
    });

    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    const totalSpent = customer.orders.reduce((sum, o) => sum + o.totalPaise, 0);

    return NextResponse.json({
      ...customer,
      totalOrders: customer._count.orders,
      totalSpent,
      _count: undefined,
    });
  } catch (error) {
    console.error('Admin customer detail error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
