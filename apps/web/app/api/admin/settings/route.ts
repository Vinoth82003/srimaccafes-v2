import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/lib/api-utils';
import { z } from 'zod';

export async function GET() {
  const auth = await requirePermission('edit_config');
  if (auth.error) return auth.error;

  try {
    // AdminConfig is a singleton — get or create
    let config = await prisma.adminConfig.findFirst();
    if (!config) {
      config = await prisma.adminConfig.create({ data: {} });
    }

    return NextResponse.json({ config });
  } catch (error) {
    console.error('Admin settings error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

const updateSchema = z.object({
  moqUnits: z.number().int().positive().optional(),
  smallOrderThresholdUnits: z.number().int().positive().optional(),
  smallOrderSurchargePaise: z.number().int().min(0).optional(),
});

export async function PUT(request: NextRequest) {
  const auth = await requirePermission('edit_config');
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    let config = await prisma.adminConfig.findFirst();
    if (!config) {
      config = await prisma.adminConfig.create({ data: parsed.data });
    } else {
      config = await prisma.adminConfig.update({
        where: { id: config.id },
        data: parsed.data,
      });
    }

    return NextResponse.json(config);
  } catch (error) {
    console.error('Admin settings update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
