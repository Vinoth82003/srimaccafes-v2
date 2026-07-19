import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/lib/api-utils';
import { createProductSchema } from '@/lib/validators';
import { Prisma } from '@prisma/client';
import { emailHelpers } from '@/lib/email';
import { subscriberNewsletterEmail } from '@/lib/email-templates';

function slugify(text: string): string {
  return text.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
}

export async function GET(request: NextRequest) {
  const auth = await requirePermission('product_crud');
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get('pageSize') || '20')));
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const active = searchParams.get('active');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    if (category && category !== 'ALL') {
      where.category = category;
    }

    if (active !== null && active !== undefined && active !== 'ALL') {
      where.active = active === 'true';
    }

    if (search) {
      where.OR = [
        { slug: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true,
          name: true,
          slug: true,
          category: true,
          images: true,
          active: true,
          shelfLifeDays: true,
          createdAt: true,
          _count: { select: { variants: true } },
        },
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({ products, total, page, pageSize, hasMore: page * pageSize < total });
  } catch (error) {
    console.error('Admin products list error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requirePermission('product_crud');
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = createProductSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { name, slug, category, description, images, shelfLifeDays, variants } = parsed.data;

    const productSlug = slug || slugify(name.en);

    const product = await prisma.product.create({
      data: {
        name: name as unknown as Prisma.InputJsonValue,
        slug: productSlug,
        category: category as never,
        description: description as unknown as Prisma.InputJsonValue,
        images: images || [],
        shelfLifeDays: shelfLifeDays || 30,
        active: true,
        variants: {
          create: variants.map((v) => ({
            size: v.size as never,
            capacityMl: v.capacityMl,
            heightMm: v.heightMm,
            topDiameterMm: v.topDiameterMm,
            bottomDiameterMm: v.bottomDiameterMm,
            weightG: v.weightG,
            pricePaise: v.pricePaise,
            inStock: v.inStock ?? true,
          })),
        },
      },
      include: { variants: true },
    });

    // Notify subscribers about new product (fire and forget)
    const productName = (name as Record<string, string>)?.en || 'New Product';
    prisma.subscriber.findMany({
      where: { subscribed: true },
      select: { email: true, unsubscribeToken: true },
    }).then((subs) => {
      const siteUrl = process.env.NEXTAUTH_URL || 'https://srimaccafes.com';
      subs.forEach((sub) => {
        const template = subscriberNewsletterEmail({
          subject: `New at Srimaccafes — ${productName}`,
          headline: `Just dropped: ${productName}`,
          body: `<p>We just added something new to the collection. Be the first to try it.</p>`,
          ctaText: 'View Product',
          ctaUrl: `${siteUrl}/products/${productSlug}`,
          unsubscribeToken: sub.unsubscribeToken,
        });
        emailHelpers.sendEmail({ to: sub.email, subject: template.subject, html: template.html })
          .catch((err) => console.error('Subscriber notify failed:', err));
      });
    }).catch((err) => console.error('Subscriber list fetch failed:', err));

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error('Admin product create error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
