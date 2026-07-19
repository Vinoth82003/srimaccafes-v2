import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/lib/api-utils';
import { z } from 'zod';
import { Prisma } from '@prisma/client';

export async function GET() {
  const auth = await requirePermission('edit_cms');
  if (auth.error) return auth.error;

  try {
    const pages = await prisma.cMSContent.findMany({
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json({ pages });
  } catch (error) {
    console.error('Admin CMS list error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

const createSchema = z.object({
  key: z.string().min(1).regex(/^[a-z0-9-]+$/, 'Key must be lowercase alphanumeric with hyphens'),
  content: z.any() as z.ZodType<Record<string, unknown>>,
});

export async function POST(request: NextRequest) {
  const auth = await requirePermission('edit_cms');
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = createSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const existing = await prisma.cMSContent.findUnique({
      where: { key: parsed.data.key },
    });

    if (existing) {
      return NextResponse.json({ error: 'A page with this key already exists' }, { status: 409 });
    }

    const page = await prisma.cMSContent.create({
      data: {
        key: parsed.data.key,
        content: parsed.data.content as unknown as Prisma.InputJsonValue,
      },
    });

    return NextResponse.json(page, { status: 201 });
  } catch (error) {
    console.error('Admin CMS create error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
