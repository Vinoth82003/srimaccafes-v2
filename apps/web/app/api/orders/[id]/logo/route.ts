import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { cloudinaryHelpers } from '@/lib/cloudinary';

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10MB per spec
const ALLOWED_EXT = ['jpg', 'jpeg', 'png', 'pdf', 'ai'];
const LOGO_CATEGORIES = ['LOGO_PRINTED', 'CUSTOM_FLAVOUR_LOGO'];

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: orderId } = await params;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: { id: true, userId: true, status: true, items: true },
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (order.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Only logo orders can upload artwork, and only while approval is pending/open.
    const hasLogoItem = (order.items as Array<{ category?: string }>).some((i) =>
      LOGO_CATEGORIES.includes(i.category || '')
    );
    if (!hasLogoItem) {
      return NextResponse.json(
        { error: 'This order does not contain logo-printed products' },
        { status: 400 }
      );
    }

    if (!['PLACED', 'CONFIRMED', 'LOGO_APPROVAL_PENDING'].includes(order.status)) {
      return NextResponse.json(
        { error: 'Artwork can no longer be uploaded for this order' },
        { status: 400 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file');
    const inkColorsRaw = formData.get('inkColors');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Artwork file is required' }, { status: 400 });
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: 'File exceeds the 10MB limit' },
        { status: 400 }
      );
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!ALLOWED_EXT.includes(ext)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Use JPG, PNG, PDF or AI.' },
        { status: 400 }
      );
    }

    let inkColors: string[] = [];
    if (typeof inkColorsRaw === 'string' && inkColorsRaw.trim()) {
      try {
        const parsed = JSON.parse(inkColorsRaw);
        inkColors = Array.isArray(parsed) ? parsed.map(String) : [inkColorsRaw];
      } catch {
        inkColors = inkColorsRaw.split(',').map((c) => c.trim()).filter(Boolean);
      }
    }

    if (inkColors.length === 0) {
      return NextResponse.json(
        { error: 'Select at least one edible ink color' },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await cloudinaryHelpers.uploadFile(buffer, {
      folder: `srimaccafes/logos/${orderId}`,
      resourceType: ext === 'pdf' || ext === 'ai' ? 'raw' : 'image',
    });

    const artwork = await prisma.logoArtwork.create({
      data: {
        orderId: order.id,
        userId: session.user.id,
        fileUrl: uploaded.url,
        fileType: ext,
        inkColors,
        status: 'PENDING',
      },
    });

    // Advance order to logo approval pending if it isn't there yet.
    if (order.status !== 'LOGO_APPROVAL_PENDING') {
      await prisma.order.update({
        where: { id: order.id },
        data: {
          status: 'LOGO_APPROVAL_PENDING',
          statusHistory: {
            push: {
              status: 'LOGO_APPROVAL_PENDING',
              at: new Date().toISOString(),
              note: 'Logo artwork submitted by customer',
            },
          },
        },
      });
    }

    return NextResponse.json(artwork, { status: 201 });
  } catch (error) {
    console.error('Logo upload error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: orderId } = await params;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: { id: true, userId: true },
    });

    if (!order || order.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const artworks = await prisma.logoArtwork.findMany({
      where: { orderId: order.id, userId: session.user.id },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ artworks });
  } catch (error) {
    console.error('Logo list error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
