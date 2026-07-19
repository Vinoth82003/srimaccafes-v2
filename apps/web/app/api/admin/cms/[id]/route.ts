import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/lib/api-utils';
import { z } from 'zod';
import { Prisma } from '@prisma/client';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission('edit_cms');
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const page = await prisma.cMSContent.findUnique({ where: { id } });

    if (!page) {
      return NextResponse.json({ error: 'Page not found' }, { status: 404 });
    }

    return NextResponse.json(page);
  } catch (error) {
    console.error('Admin CMS detail error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

const updateSchema = z.object({
  content: z.any() as z.ZodType<Record<string, unknown>>,
});

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission('edit_cms');
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const page = await prisma.cMSContent.update({
      where: { id },
      data: { content: parsed.data.content as unknown as Prisma.InputJsonValue },
    });

    return NextResponse.json(page);
  } catch (error) {
    console.error('Admin CMS update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission('edit_cms');
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    await prisma.cMSContent.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Admin CMS delete error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
