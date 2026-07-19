import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { ProductDetail } from '@/components/products/product-detail';
import { Metadata } from 'next';
import { getLocalizedProductName, getLocalizedDescription } from '@/lib/i18n/utils';
import { getProductBySlug } from '@/lib/products';

interface ProductPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

async function Product({ locale, slug }: { locale: string; slug: string }) {
  const product = await getProductBySlug(slug, locale);

  if (!product) {
    notFound();
  }

  return <ProductDetail product={product} locale={locale} />;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug, locale } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    select: {
      name: true,
      description: true,
      images: true,
    },
  });

  if (!product) {
    return { title: 'Product Not Found' };
  }

  const name = getLocalizedProductName(product.name, locale);
  const description = getLocalizedDescription(product.description, locale);

  return {
    title: `${name} — Srimaccafes`,
    description: description.substring(0, 160),
    openGraph: {
      title: `${name} — Srimaccafes`,
      description: description.substring(0, 160),
      images: product.images[0] ? [product.images[0]] : [],
    },
    alternates: {
      canonical: `https://srimaccafes.in/${locale}/products/${slug}`,
      languages: {
        en: `https://srimaccafes.in/en/products/${slug}`,
        ta: `https://srimaccafes.in/ta/products/${slug}`,
      },
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { locale, slug } = await params;

  // Fetch product for JSON-LD (lightweight query)
  const dbProduct = await prisma.product.findUnique({
    where: { slug },
    select: {
      name: true,
      description: true,
      images: true,
      category: true,
      variants: {
        select: { pricePaise: true, inStock: true, size: true },
        orderBy: { pricePaise: 'asc' },
      },
    },
  });

  const productName = dbProduct ? getLocalizedProductName(dbProduct.name, locale) : '';
  const productDescription = dbProduct ? getLocalizedDescription(dbProduct.description, locale) : '';
  const lowestPrice = dbProduct?.variants.find((v) => v.inStock)?.pricePaise ?? 0;

  const jsonLd = dbProduct ? {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: productName,
    description: productDescription.substring(0, 500),
    image: dbProduct.images,
    brand: {
      '@type': 'Brand',
      name: 'Srimaccafes',
    },
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'INR',
      lowPrice: (lowestPrice / 100).toFixed(0),
      availability: lowestPrice > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: `https://srimaccafes.in/${locale}/products/${slug}`,
    },
    category: dbProduct.category,
  } : null;

  return (
    <div className="min-h-screen bg-muted py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {jsonLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
        )}
        <Suspense fallback={<div className="text-center py-12">Loading...</div>}>
          <Product locale={locale} slug={slug} />
        </Suspense>
      </div>
    </div>
  );
}
