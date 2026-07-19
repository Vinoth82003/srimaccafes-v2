import { ProductCard } from './product-card';

interface ProductGridProps {
  products: Array<{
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
  }>;
  locale: string;
  emptyLabel?: string;
}

export function ProductGrid({ products, locale, emptyLabel }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="text-center py-24">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
          <span className="text-3xl">🔍</span>
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">
          {emptyLabel || 'No products found'}
        </h3>
        <p className="text-sm text-muted-foreground">
          Try adjusting your filters or check back later.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-8">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} locale={locale} />
      ))}
    </div>
  );
}
