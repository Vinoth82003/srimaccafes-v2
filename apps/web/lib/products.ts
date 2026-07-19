import { prisma } from '@/lib/prisma';
import { redis } from '@/lib/redis';
import { getLocalizedProductName, getLocalizedDescription } from '@/lib/i18n/utils';

const CATALOG_TTL = 600; // 10 minutes
const PRODUCT_TTL = 600; // 10 minutes

export interface ProductListItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  images: string[];
  variants: Array<{
    id: string;
    size: string;
    pricePaise: number;
    inStock: boolean;
  }>;
  averageRating: number | null;
}

export interface ProductListResult {
  products: ProductListItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface GetProductsParams {
  locale: string;
  category?: string;
  page?: number;
  limit?: number;
  search?: string;
}

export async function getProducts({
  locale,
  category,
  page = 1,
  limit = 12,
  search,
}: GetProductsParams): Promise<ProductListResult> {
  const skip = (page - 1) * limit;
  const cacheKey = `catalog:${locale}:${category || 'all'}:${page}:${limit}:${search || ''}`;

  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached) as ProductListResult;
  }

  const where: Record<string, unknown> = { active: true };

  if (category) {
    where.category = category;
  }

  if (search) {
    where.OR = [
      { name: { en: { contains: search, mode: 'insensitive' } } },
      { name: { ta: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        variants: {
          select: { id: true, size: true, pricePaise: true, inStock: true },
        },
        reviews: { select: { rating: true }, where: { hidden: false } },
      },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.count({ where }),
  ]);

  const transformedProducts: ProductListItem[] = products.map((product) => ({
    id: product.id,
    name: getLocalizedProductName(product.name, locale),
    slug: product.slug,
    category: product.category,
    images: product.images,
    variants: product.variants,
    averageRating:
      product.reviews.length > 0
        ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
        : null,
  }));

  const result: ProductListResult = {
    products: transformedProducts,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };

  await redis.setEx(cacheKey, CATALOG_TTL, JSON.stringify(result));
  return result;
}

export interface ProductDetailData {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  images: string[];
  shelfLifeDays: number;
  variants: Array<{
    id: string;
    size: string;
    pricePaise: number;
    inStock: boolean;
    capacityMl: number;
    heightMm: number;
    topDiameterMm: number;
    bottomDiameterMm: number;
    weightG: number;
  }>;
  reviews: Array<{
    id: string;
    rating: number;
    comment: string | null;
    createdAt: string;
    userName: string;
  }>;
  averageRating: number | null;
  reviewCount: number;
}

export async function getProductBySlug(
  slug: string,
  locale: string
): Promise<ProductDetailData | null> {
  const cacheKey = `product:${slug}:${locale}`;

  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached) as ProductDetailData;
  }

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      variants: { orderBy: { pricePaise: 'asc' } },
      reviews: {
        where: { hidden: false },
        select: {
          id: true,
          rating: true,
          comment: true,
          createdAt: true,
          user: { select: { name: true } },
        },
        take: 10,
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!product || !product.active) {
    return null;
  }

  const result: ProductDetailData = {
    id: product.id,
    name: getLocalizedProductName(product.name, locale),
    slug: product.slug,
    category: product.category,
    description: getLocalizedDescription(product.description, locale),
    images: product.images,
    shelfLifeDays: product.shelfLifeDays,
    variants: product.variants.map((v) => ({
      id: v.id,
      size: v.size,
      pricePaise: v.pricePaise,
      inStock: v.inStock,
      capacityMl: v.capacityMl,
      heightMm: v.heightMm,
      topDiameterMm: v.topDiameterMm,
      bottomDiameterMm: v.bottomDiameterMm,
      weightG: v.weightG,
    })),
    reviews: product.reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt.toISOString(),
      userName: r.user?.name || 'Anonymous',
    })),
    averageRating:
      product.reviews.length > 0
        ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
        : null,
    reviewCount: product.reviews.length,
  };

  await redis.setEx(cacheKey, PRODUCT_TTL, JSON.stringify(result));
  return result;
}
