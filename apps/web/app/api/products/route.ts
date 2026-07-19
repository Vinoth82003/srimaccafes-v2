import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { redis } from '@/lib/redis';
import { getLocalizedProductName, getLocalizedDescription } from '@/lib/i18n/utils';

const CACHE_TTL = 600; // 10 minutes

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const locale = searchParams.get('locale') || 'en';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    const search = searchParams.get('search');

    const skip = (page - 1) * limit;

    // Build cache key
    const cacheKey = `catalog:${locale}:${category || 'all'}:${page}:${search || ''}`;

    // Check cache
    const cached = await redis.get(cacheKey);
    if (cached) {
      return NextResponse.json(JSON.parse(cached));
    }

    // Build where clause
    const where: Record<string, unknown> = { active: true };

    if (category) {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { name: { en: { contains: search, mode: 'insensitive' } } },
        { name: { ta: { contains: search, mode: 'insensitive' } } },
        { description: { en: { contains: search, mode: 'insensitive' } } },
      ];
    }

    // Fetch products
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          variants: {
            select: {
              id: true,
              size: true,
              pricePaise: true,
              inStock: true,
              capacityMl: true,
            },
          },
          reviews: {
            select: {
              rating: true,
            },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.count({ where }),
    ]);

    // Transform products
    const transformedProducts = products.map((product) => ({
      id: product.id,
      name: getLocalizedProductName(product.name, locale),
      slug: product.slug,
      category: product.category,
      description: getLocalizedDescription(product.description, locale),
      images: product.images,
      shelfLifeDays: product.shelfLifeDays,
      variants: product.variants,
      averageRating:
        product.reviews.length > 0
          ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
          : null,
      reviewCount: product.reviews.length,
    }));

    const result = {
      products: transformedProducts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };

    // Cache result
    await redis.setEx(cacheKey, CACHE_TTL, JSON.stringify(result));

    return NextResponse.json(result);
  } catch (error) {
    console.error('Products fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
