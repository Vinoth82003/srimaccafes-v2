import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/lib/api-utils';
import { updateVariantsSchema } from '@/lib/validators';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission('product_crud');
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = updateVariantsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const existing = await prisma.product.findUnique({ where: { id }, select: { id: true } });
    if (!existing) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Delete existing variants and recreate
    await prisma.productVariant.deleteMany({ where: { productId: id } });

    const variants = await prisma.productVariant.createMany({
      data: parsed.data.variants.map((v) => ({
        productId: id,
        size: v.size as 'SMALL' | 'MEDIUM' | 'LARGE',
        capacityMl: v.capacityMl,
        heightMm: v.heightMm,
        topDiameterMm: v.topDiameterMm,
        bottomDiameterMm: v.bottomDiameterMm,
        weightG: v.weightG,
        pricePaise: v.pricePaise,
        inStock: v.inStock,
      })),
    });

    const updated = await prisma.productVariant.findMany({
      where: { productId: id },
      orderBy: { pricePaise: 'asc' },
    });

    return NextResponse.json({ variants: updated, count: variants.count });
  } catch (error) {
    console.error('Admin variants update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
