import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/lib/api-utils';
import { validateStatusTransition } from '@/lib/admin-utils';
import { notifications } from '@/lib/notifications';
import { z } from 'zod';

const updateStatusSchema = z.object({
  status: z.string().min(1),
  note: z.string().optional(),
});

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission('view_orders');
  if (auth.error) return auth.error;

  try {
    const { id } = await params;

    const order = await prisma.order.findUnique({
      where: { id },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        totalPaise: true,
        subtotalPaise: true,
        shippingPaise: true,
        smallOrderSurchargePaise: true,
        paymentMethod: true,
        paymentStatus: true,
        shippingAddress: true,
        items: true,
        statusHistory: true,
        createdAt: true,
        updatedAt: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            type: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error('Admin order detail error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission('update_order_status');
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = updateStatusSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { status: newStatus, note } = parsed.data;

    const order = await prisma.order.findUnique({
      where: { id },
      select: {
        status: true,
        orderNumber: true,
        totalPaise: true,
        userId: true,
        user: {
          select: {
            name: true,
            email: true,
            phone: true,
            preferredLang: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (!validateStatusTransition(order.status, newStatus as never)) {
      return NextResponse.json(
        { error: `Cannot transition from ${order.status} to ${newStatus}` },
        { status: 400 }
      );
    }

    const oldStatus = order.status;

    const updated = await prisma.order.update({
      where: { id },
      data: {
        status: newStatus as never,
        statusHistory: {
          push: {
            status: newStatus,
            at: new Date().toISOString(),
            note: note || `Status updated by ${auth.user.email || 'admin'}`,
            changedBy: auth.user.id,
          },
        },
      },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        statusHistory: true,
      },
    });

    // Send notification (fire-and-forget)
    notifications.sendOrderStatusUpdate(
      {
        orderId: order.user ? updated.id : updated.id,
        orderNumber: updated.orderNumber,
        customerName: order.user?.name || 'Customer',
        customerEmail: order.user?.email,
        customerPhone: order.user?.phone,
        totalPaise: order.totalPaise,
        status: newStatus as never,
        note,
        locale: order.user?.preferredLang === 'TA' ? 'ta' : 'en',
      },
      oldStatus,
      newStatus as never,
      note
    ).catch((err) => console.error('Notification error:', err));

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Admin order status update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
