import { prisma } from '@/lib/prisma';
import { redis } from '@/lib/redis';
import { Hero } from '@/components/storefront/hero';
import { BrandHighlights } from '@/components/storefront/brand-highlights';
import { FeaturedProducts } from '@/components/storefront/featured-products';
import { HowItWorks } from '@/components/storefront/how-it-works';
import { Testimonial } from '@/components/storefront/testimonial';
import { CtaSection } from '@/components/storefront/cta-section';
import { Metadata } from 'next';
import { getLocalizedProductName } from '@/lib/i18n/utils';

const CACHE_TTL = 600;

export const metadata: Metadata = {
  title: 'Srimaccafes — Eco-Friendly Edible Waffle Cups',
  description:
    'Shop eco-friendly edible waffle cups — plain, flavored, custom logo-printed. Pan India delivery. B2B & B2C.',
  openGraph: {
    title: 'Srimaccafes — Eco-Friendly Edible Waffle Cups',
    description:
      'Shop eco-friendly edible waffle cups — plain, flavored, custom logo-printed. Pan India delivery.',
    url: 'https://srimaccafes.in',
  },
};

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;

  const cacheKey = `featured:${locale}`;
  const cached = await redis.get(cacheKey);

  let featuredProducts;

  if (cached) {
    featuredProducts = JSON.parse(cached);
  } else {
    const products = await prisma.product.findMany({
      where: { active: true },
      include: {
        variants: {
          select: {
            id: true,
            size: true,
            pricePaise: true,
            inStock: true,
          },
        },
        reviews: {
          select: {
            rating: true,
          },
        },
      },
      take: 6,
      orderBy: { createdAt: 'desc' },
    });

    featuredProducts = products.map((product) => ({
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

    await redis.setEx(cacheKey, CACHE_TTL, JSON.stringify(featuredProducts));
  }

  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Srimaccafes',
    url: 'https://srimaccafes.in',
    logo: 'https://srimaccafes.in/logo.png',
    description: 'Eco-friendly edible waffle cups — plain, flavored, custom logo-printed.',
    sameAs: ['https://instagram.com/srimaccafes'],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+91-98765-43210',
      contactType: 'customer service',
    },
  };

  return (
    <main className="overflow-x-hidden w-full max-w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <Hero locale={locale} />
      <BrandHighlights locale={locale} />
      <FeaturedProducts products={featuredProducts} locale={locale} />
      <HowItWorks locale={locale} />
      <Testimonial locale={locale} />
      <CtaSection locale={locale} />
    </main>
  );
}
