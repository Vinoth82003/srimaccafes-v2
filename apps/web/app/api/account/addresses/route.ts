import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/api-utils';
import { z } from 'zod';

const addressSchema = z.object({
  label: z.string().min(1),
  line1: z.string().min(1),
  line2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().min(1),
  pincode: z.string().min(6),
  phone: z.string().min(10),
  isDefault: z.boolean().optional(),
});

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const user = await prisma.user.findUnique({
      where: { id: auth.user.id },
      select: { addresses: true },
    });

    return NextResponse.json({ addresses: user?.addresses || [] });
  } catch (error) {
    console.error('Account addresses error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = addressSchema.safeParse(body);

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
    const newAddress = {
      id: crypto.randomUUID(),
      ...parsed.data,
      createdAt: new Date().toISOString(),
    };

    // If setting as default, unset others
    if (parsed.data.isDefault) {
      for (const addr of addresses) {
        addr.isDefault = false;
      }
    }

    addresses.push(newAddress);

    await prisma.user.update({
      where: { id: auth.user.id },
      data: { addresses: addresses as never },
    });

    return NextResponse.json(newAddress, { status: 201 });
  } catch (error) {
    console.error('Account address create error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
