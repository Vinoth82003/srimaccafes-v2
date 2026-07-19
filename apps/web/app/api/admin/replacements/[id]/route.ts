import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/lib/api-utils';
import { notifications } from '@/lib/notifications';
import { z } from 'zod';
import { ReplacementStatus } from '@prisma/client';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission('review_replacements');
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const replacement = await prisma.replacementRequest.findUnique({ where: { id } });

    if (!replacement) {
      return NextResponse.json({ error: 'Replacement request not found' }, { status: 404 });
    }

    const [user, order] = await Promise.all([
      prisma.user.findUnique({
        where: { id: replacement.userId },
        select: { id: true, name: true, email: true, phone: true },
      }),
      prisma.order.findUnique({
        where: { id: replacement.orderId },
        select: { id: true, orderNumber: true, totalPaise: true, status: true },
      }),
    ]);

    return NextResponse.json({ ...replacement, user, order });
  } catch (error) {
    console.error('Admin replacement detail error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

const reviewSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  notes: z.string().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission('review_replacements');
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

    const existing = await prisma.replacementRequest.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Replacement request not found' }, { status: 404 });
    }

    const updated = await prisma.replacementRequest.update({
      where: { id },
      data: {
        status: parsed.data.status as ReplacementStatus,
        adminNote: parsed.data.notes || null,
      },
    });

    // Load user + order for notification (fire-and-forget).
    const [user, order] = await Promise.all([
      prisma.user.findUnique({
        where: { id: existing.userId },
        select: { id: true, name: true, email: true, phone: true, preferredLang: true },
      }),
      prisma.order.findUnique({
        where: { id: existing.orderId },
        select: { id: true, orderNumber: true, totalPaise: true },
      }),
    ]);

    if (order && user) {
      notifications
        .sendReplacementDecision(
          {
            orderId: order.id,
            orderNumber: order.orderNumber,
            customerName: user.name || 'Customer',
            customerEmail: user.email,
            customerPhone: user.phone,
            totalPaise: order.totalPaise,
            locale: user.preferredLang === 'TA' ? 'ta' : 'en',
          },
          parsed.data.status === 'APPROVED' ? 'approved' : 'rejected',
          parsed.data.notes || undefined
        )
        .catch((err) => console.error('Replacement notification error:', err));
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Admin replacement review error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
