import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/lib/api-utils';

export async function GET(request: NextRequest) {
  const auth = await requirePermission('approve_logo');
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'PENDING';
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const skip = (page - 1) * limit;

    const where = status === 'ALL' ? {} : { status };

    const [artworks, total] = await Promise.all([
      prisma.logoArtwork.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'asc' },
      }),
      prisma.logoArtwork.count({ where }),
    ]);

    return NextResponse.json({
      artworks,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Admin logo artworks error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
