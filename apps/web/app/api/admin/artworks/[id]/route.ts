import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/lib/api-utils';
import { notifications } from '@/lib/notifications';
import { z } from 'zod';

const reviewSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  notes: z.string().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission('approve_logo');
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const existing = await prisma.logoArtwork.findUnique({
      where: { id },
      select: { id: true, status: true, orderId: true, userId: true },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Artwork not found' }, { status: 404 });
    }

    if (existing.status !== 'PENDING') {
      return NextResponse.json({ error: 'Artwork has already been reviewed' }, { status: 400 });
    }

    const newOrderStatus = parsed.data.status === 'APPROVED' ? 'LOGO_APPROVED' : 'LOGO_REJECTED';

    // Load the linked order + customer for notification.
    const order = existing.orderId
      ?       await prisma.order.findUnique({
          where: { id: existing.orderId },
          select: {
            id: true,
            orderNumber: true,
            status: true,
            totalPaise: true,
            userId: true,
            user: { select: { name: true, email: true, phone: true, preferredLang: true } },
          },
        })
      : null;

    const artwork = await prisma.$transaction(async (tx) => {
      const updated = await tx.logoArtwork.update({
        where: { id },
        data: {
          status: parsed.data.status,
          reviewNote: parsed.data.notes || null,
          reviewedBy: auth.user.id,
        },
      });

      // Advance the linked order's logo state (only if still in the approval flow).
      if (order && order.status === 'LOGO_APPROVAL_PENDING') {
        await tx.order.update({
          where: { id: order.id },
          data: {
            status: newOrderStatus,
            statusHistory: {
              push: {
                status: newOrderStatus,
                at: new Date().toISOString(),
                note: parsed.data.notes
                  ? `Logo ${parsed.data.status.toLowerCase()}: ${parsed.data.notes}`
                  : `Logo ${parsed.data.status.toLowerCase()} by admin`,
                changedBy: auth.user.id,
              },
            },
          },
        });
      }

      return updated;
    });

    // Notify the customer of the logo decision.
    if (order) {
      notifications
        .sendLogoStatusUpdate(
          {
            orderId: order.id,
            orderNumber: order.orderNumber,
            customerName: order.user?.name || 'Customer',
            customerEmail: order.user?.email,
            customerPhone: order.user?.phone,
            totalPaise: order.totalPaise,
            status: order.status as never,
            locale: order.user?.preferredLang === 'TA' ? 'ta' : 'en',
          },
          parsed.data.status === 'APPROVED' ? 'approved' : 'rejected',
          parsed.data.notes || undefined
        )
        .catch((err) => console.error('Logo notification error:', err));
    }

    return NextResponse.json(artwork);
  } catch (error) {
    console.error('Admin logo review error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
