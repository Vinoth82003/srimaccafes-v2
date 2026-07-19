import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/api-utils';
import { z } from 'zod';

const updateAddressSchema = z.object({
  label: z.string().min(1).optional(),
  line1: z.string().min(1).optional(),
  line2: z.string().optional(),
  city: z.string().min(1).optional(),
  state: z.string().min(1).optional(),
  pincode: z.string().min(6).optional(),
  phone: z.string().min(10).optional(),
  isDefault: z.boolean().optional(),
});

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = updateAddressSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: auth.user.id },
      select: { addresses: true },
    });

    const addresses = (user?.addresses || []) as Array<Record<string, unknown>>;
    const index = addresses.findIndex((a) => a.id === id);

    if (index === -1) {
      return NextResponse.json({ error: 'Address not found' }, { status: 404 });
    }

    addresses[index] = { ...addresses[index], ...parsed.data };

    // If setting as default, unset others
    if (parsed.data.isDefault) {
      for (let i = 0; i < addresses.length; i++) {
        if (i !== index) addresses[i].isDefault = false;
      }
    }

    await prisma.user.update({
      where: { id: auth.user.id },
      data: { addresses: addresses as never },
    });

    return NextResponse.json(addresses[index]);
  } catch (error) {
    console.error('Account address update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const user = await prisma.user.findUnique({
      where: { id: auth.user.id },
      select: { addresses: true },
    });

    const addresses = (user?.addresses || []) as Array<Record<string, unknown>>;
    const filtered = addresses.filter((a) => a.id !== id);

    if (filtered.length === addresses.length) {
      return NextResponse.json({ error: 'Address not found' }, { status: 404 });
    }

    await prisma.user.update({
      where: { id: auth.user.id },
      data: { addresses: filtered as never },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Account address delete error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
