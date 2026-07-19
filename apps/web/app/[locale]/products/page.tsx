import { Suspense } from 'react';
import { Metadata } from 'next';
import { getProducts } from '@/lib/products';
import { ProductGrid } from '@/components/products/product-grid';
import { Pagination } from '@/components/ui/pagination';
import { ProductCardSkeleton } from '@/components/ui/skeleton';
import { CategoryFilters } from '@/components/products/category-filters';

export const metadata: Metadata = {
  title: 'Products — Srimaccafes',
  description:
    'Browse our range of eco-friendly edible waffle cups. Plain, chocolate, strawberry, mango flavors.',
};

interface ProductsPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string; page?: string; search?: string }>;
}

async function ProductsList({
  locale,
  category,
  page,
  search,
}: {
  locale: string;
  category?: string;
  page: number;
  search?: string;
}) {
  const result = await getProducts({ locale, category, page, search });

  const buildHref = (pageNum: number) => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (search) params.set('search', search);
    params.set('page', String(pageNum));
    return `/products?${params.toString()}`;
  };

  return (
    <div>
      <ProductGrid products={result.products} locale={locale} emptyLabel="No products found." />
      {result.pagination.totalPages > 1 && (
        <Pagination
          currentPage={result.pagination.page}
          totalPages={result.pagination.totalPages}
          buildHref={buildHref}
          className="mt-12"
        />
      )}
    </div>
  );
}

export default async function ProductsPage({ params, searchParams }: ProductsPageProps) {
  const { locale } = await params;
  const { category, page = '1', search } = await searchParams;
  const pageNum = parseInt(page);

  const content = {
    en: {
      title: 'Our Products',
      subtitle: 'Discover our range of eco-friendly edible waffle cups',
      all: 'All',
    },
    ta: {
      title: 'எங்கள் தயாரிப்புகள்',
      subtitle: 'எங்கள் சுற்றுச்சூழல் நட்பு சாப்பிடக்கூடிய வாஃபிள் கப்களின் வரம்பை ஆராயுங்கள்',
      all: 'அனைத்தும்',
    },
  };

  const t = content[locale as 'en' | 'ta'] || content.en;

  return (
    <div className="min-h-screen bg-muted">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground font-display tracking-tight mb-2">
            {t.title}
          </h1>
          <p className="text-muted-foreground">{t.subtitle}</p>
        </div>

        {/* Category Filters */}
        <CategoryFilters locale={locale} activeCategory={category} />

        {/* Products Grid */}
        <Suspense
          fallback={
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          }
        >
          <ProductsList
            locale={locale}
            category={category}
            page={pageNum}
            search={search}
          />
        </Suspense>
      </div>
    </div>
  );
}
