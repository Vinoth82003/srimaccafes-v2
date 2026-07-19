import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/lib/api-utils';

export async function GET(request: NextRequest) {
  const auth = await requirePermission('view_enquiries');
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};
    if (status && status !== 'ALL') {
      where.status = status;
    }

    const enquiries = await prisma.b2BEnquiry.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        contactNumber: true,
        email: true,
        businessDetails: true,
        status: true,
        createdAt: true,
        handledBy: true,
      },
    });

    return NextResponse.json({ enquiries });
  } catch (error) {
    console.error('Admin enquiries list error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
