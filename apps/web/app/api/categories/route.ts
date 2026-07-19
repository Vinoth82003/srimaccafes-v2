import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { redis } from '@/lib/redis';
import { getCategoryName, categoryToSlug } from '@/lib/categories';

const CACHE_TTL = 3600; // 1 hour

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const locale = searchParams.get('locale') || 'en';

    // Check cache
    const cacheKey = `categories:${locale}`;
    const cached = await redis.get(cacheKey);
    if (cached) {
      return NextResponse.json(JSON.parse(cached));
    }

    // Fetch categories from products
    const categories = await prisma.product.groupBy({
      by: ['category'],
      where: { active: true },
      _count: {
        id: true,
      },
    });

    // Transform categories
    const transformedCategories = categories.map((cat) => ({
      id: cat.category,
      name: getCategoryName(cat.category, locale),
      slug: categoryToSlug(cat.category),
      productCount: cat._count.id,
    }));

    const result = { categories: transformedCategories };

    // Cache result
    await redis.setEx(cacheKey, CACHE_TTL, JSON.stringify(result));

    return NextResponse.json(result);
  } catch (error) {
    console.error('Categories fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
