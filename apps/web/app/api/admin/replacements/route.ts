import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/lib/api-utils';
import { ReplacementStatus } from '@prisma/client';

export async function GET(request: NextRequest) {
  const auth = await requirePermission('review_replacements');
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'SUBMITTED';
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const skip = (page - 1) * limit;

    const where = status === 'ALL' ? {} : { status: status as ReplacementStatus };

    const [requests, total] = await Promise.all([
      prisma.replacementRequest.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'asc' },
      }),
      prisma.replacementRequest.count({ where }),
    ]);

    // Enrich with user and order data
    const enriched = await Promise.all(
      requests.map(async (r) => {
        const [user, order] = await Promise.all([
          prisma.user.findUnique({
            where: { id: r.userId },
            select: { id: true, name: true, email: true },
          }),
          prisma.order.findUnique({
            where: { id: r.orderId },
            select: { id: true, orderNumber: true, totalPaise: true },
          }),
        ]);
        return { ...r, user, order };
      })
    );

    return NextResponse.json({
      requests: enriched,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Admin replacements list error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
