import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/lib/api-utils';

export async function GET(request: NextRequest) {
  const auth = await requirePermission('moderate_reviews');
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(request.url);
    const filter = searchParams.get('filter') || 'pending'; // pending | hidden | all
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(50, parseInt(searchParams.get('limit') || '20', 10));
    const skip = (page - 1) * limit;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};
    if (filter === 'hidden') {
      where.hidden = true;
    } else if (filter === 'pending') {
      where.hidden = false;
      where.moderated = false;
    }
    // 'all' = no filter

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          rating: true,
          comment: true,
          moderated: true,
          hidden: true,
          createdAt: true,
          productId: true,
          userId: true,
          orderId: true,
          user: { select: { id: true, name: true, email: true } },
          product: { select: { id: true, name: true, slug: true } },
        },
      }),
      prisma.review.count({ where }),
    ]);

    return NextResponse.json({
      reviews,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Admin reviews list error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
