import { Suspense } from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProducts } from '@/lib/products';
import { slugToCategory, getCategoryName, getAllCategories } from '@/lib/categories';
import { ProductGrid } from '@/components/products/product-grid';
import { Pagination } from '@/components/ui/pagination';
import { Breadcrumb } from '@/components/ui/breadcrumb';

interface CategoryPageProps {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateStaticParams() {
  return getAllCategories().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const category = slugToCategory(slug);

  if (!category) {
    return { title: 'Category Not Found — Srimaccafes' };
  }

  const name = getCategoryName(category, locale);
  return {
    title: `${name} Waffle Cups — Srimaccafes`,
    description: `Browse our range of ${name.toLowerCase()} edible waffle cups. Eco-friendly and delicious.`,
    alternates: {
      canonical: `/${locale}/categories/${slug}`,
    },
  };
}

async function CategoryProducts({
  locale,
  category,
  slug,
  page,
}: {
  locale: string;
  category: string;
  slug: string;
  page: number;
}) {
  const result = await getProducts({ locale, category, page });

  const buildHref = (pageNum: number) => `/${locale}/categories/${slug}?page=${pageNum}`;

  return (
    <div>
      <ProductGrid products={result.products} locale={locale} emptyLabel="No products found." />
      <Pagination
        currentPage={result.pagination.page}
        totalPages={result.pagination.totalPages}
        buildHref={buildHref}
        className="mt-12"
      />
    </div>
  );
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { locale, slug } = await params;
  const { page = '1' } = await searchParams;
  const pageNum = parseInt(page);

  const category = slugToCategory(slug);
  if (!category) {
    notFound();
  }

  const name = getCategoryName(category, locale);

  const labels = {
    en: { home: 'Home', products: 'Products' },
    ta: { home: 'முகப்பு', products: 'தயாரிப்புகள்' },
  };
  const l = labels[locale as 'en' | 'ta'] || labels.en;

  return (
    <div className="min-h-screen bg-muted py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumb
          items={[
            { label: l.home, href: `/${locale}` },
            { label: l.products, href: `/${locale}/products` },
            { label: name },
          ]}
          className="mb-8"
        />

        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-foreground font-display mb-4">{name}</h1>
        </div>

        <Suspense fallback={<div className="text-center py-12">Loading...</div>}>
          <CategoryProducts
            locale={locale}
            category={category}
            slug={slug}
            page={pageNum}
          />
        </Suspense>
      </div>
    </div>
  );
}
