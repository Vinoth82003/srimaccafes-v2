import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { cloudinaryHelpers } from '@/lib/cloudinary';
import { z } from 'zod';

const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50MB unboxing video
const ALLOWED_VIDEO_EXT = ['mp4', 'mov', 'webm', 'avi', 'mkv'];

const schema = z.object({
  reason: z.string().min(5, 'Please describe the issue'),
});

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
      select: { id: true, userId: true, status: true },
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (order.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Replacements only apply to delivered orders (damaged in transit).
    if (order.status !== 'DELIVERED') {
      return NextResponse.json(
        { error: 'Replacements can only be requested for delivered orders' },
        { status: 400 }
      );
    }

    // Prevent duplicate open replacement requests.
    const existing = await prisma.replacementRequest.findFirst({
      where: { orderId: order.id, status: { in: ['SUBMITTED', 'APPROVED'] } },
    });
    if (existing) {
      return NextResponse.json(
        { error: 'A replacement request is already open for this order' },
        { status: 409 }
      );
    }

    const formData = await request.formData();
    const reasonRaw = formData.get('reason');
    const video = formData.get('unboxingVideo');

    const parsed = schema.safeParse({ reason: typeof reasonRaw === 'string' ? reasonRaw : '' });
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    // Mandatory unboxing video — hard server-side block (no video, no request).
    if (!(video instanceof File)) {
      return NextResponse.json(
        { error: 'An unboxing video is required to submit a replacement request' },
        { status: 400 }
      );
    }

    if (video.size > MAX_VIDEO_BYTES) {
      return NextResponse.json(
        { error: 'Video exceeds the 50MB limit' },
        { status: 400 }
      );
    }

    const ext = video.name.split('.').pop()?.toLowerCase() || '';
    if (!ALLOWED_VIDEO_EXT.includes(ext)) {
      return NextResponse.json(
        { error: 'Unsupported video type. Use MP4, MOV, WEBM, AVI or MKV.' },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await video.arrayBuffer());
    const uploaded = await cloudinaryHelpers.uploadFile(buffer, {
      folder: `srimaccafes/replacements/${orderId}`,
      resourceType: 'video',
    });

    const replacement = await prisma.replacementRequest.create({
      data: {
        orderId: order.id,
        userId: session.user.id,
        unboxingVideoUrl: uploaded.url,
        reason: parsed.data.reason,
        status: 'SUBMITTED',
      },
    });

    return NextResponse.json(replacement, { status: 201 });
  } catch (error) {
    console.error('Replacement request error:', error);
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

    const requests = await prisma.replacementRequest.findMany({
      where: { orderId: order.id, userId: session.user.id },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ requests });
  } catch (error) {
    console.error('Replacement list error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
