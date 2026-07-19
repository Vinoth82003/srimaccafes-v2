import Link from 'next/link';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { StarRating } from '@/components/ui/star-rating';
import { PriceDisplay } from '@/components/ui/price-display';
import { WishlistButton } from '@/components/ui/wishlist-button';

interface ProductCardProps {
  product: {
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
  };
  locale: string;
  featured?: boolean;
}

export function ProductCard({ product, locale, featured = false }: ProductCardProps) {
  // Get lowest price
  const lowestPrice = Math.min(...product.variants.map((v) => v.pricePaise));
  const highestPrice = Math.max(...product.variants.map((v) => v.pricePaise));

  const content = {
    en: {
      from: 'From',
      inStock: 'In Stock',
      outOfStock: 'Out of Stock',
      sizes: 'sizes',
    },
    ta: {
      from: 'இருந்து',
      inStock: 'சரக்கு உள்ளது',
      outOfStock: 'சரக்கு இல்லை',
      sizes: 'அளவுகள்',
    },
  };

  const t = content[locale as 'en' | 'ta'] || content.en;

  return (
    <Link href={`/products/${product.slug}`} className="group block h-full">
      <div className={`rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1 h-full flex flex-col bg-[radial-gradient(ellipse_at_top_left,_hsl(142,71%,95%)_0%,_hsl(var(--card))_60%)] ${featured ? 'min-h-[400px]' : ''}`}>
        <div className={`relative bg-muted ${featured ? 'aspect-[4/3]' : 'aspect-square'}`}>
          {product.images[0] ? (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              sizes={featured ? "(max-width: 1024px) 100vw, 66vw" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"}
              className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
              No Image
            </div>
          )}
          {product.averageRating && (
            <div className="absolute top-2 right-2">
              <Badge variant="default" className="bg-card/90">
                <StarRating rating={product.averageRating} max={1} size="sm" showValue />
              </Badge>
            </div>
          )}
          <div className="absolute top-2 left-2">
            <div className="bg-card/90 rounded-full">
              <WishlistButton productId={product.id} />
            </div>
          </div>
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-foreground mb-1 group-hover:text-primary transition-colors tracking-tight">
            {product.name}
          </h3>
          <p className="text-sm text-muted-foreground mb-2">
            {product.variants.length} {t.sizes}
          </p>
          <div className="flex items-center justify-between">
            <PriceDisplay pricePaise={lowestPrice} highPricePaise={highestPrice} />
            <Badge
              variant={product.variants.some((v) => v.inStock) ? 'success' : 'error'}
            >
              {product.variants.some((v) => v.inStock) ? t.inStock : t.outOfStock}
            </Badge>
          </div>
        </div>
      </div>
    </Link>
  );
}
