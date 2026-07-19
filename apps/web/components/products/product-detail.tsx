'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StarRating } from '@/components/ui/star-rating';
import { PriceDisplay } from '@/components/ui/price-display';
import { QuantitySelector } from '@/components/ui/quantity-selector';
import { WishlistButton } from '@/components/ui/wishlist-button';
import { ReviewForm } from './review-form';
import { ImageGallery } from './image-gallery';
import { VariantSelector } from './variant-selector';
import { ReviewList } from './review-list';

interface ProductDetailProps {
  product: {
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
  };
  locale: string;
}

export function ProductDetail({ product, locale }: ProductDetailProps) {
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);
  const [quantity, setQuantity] = useState(1);

  const content = {
    en: {
      sizes: 'Sizes',
      specifications: 'Specifications',
      capacity: 'Capacity',
      height: 'Height',
      topDiameter: 'Top Diameter',
      bottomDiameter: 'Bottom Diameter',
      weight: 'Weight',
      shelfLife: 'Shelf Life',
      days: 'days',
      storage: 'Storage Instructions',
      storageDesc: 'Store in an airtight container in a cool & dry place. Keep away from moisture and direct sunlight.',
      reviews: 'Reviews',
      noReviews: 'No reviews yet',
      addToCart: 'Add to Cart',
      inStock: 'In Stock',
      outOfStock: 'Out of Stock',
      ml: 'ml',
      mm: 'mm',
      g: 'g',
    },
    ta: {
      sizes: 'அளவுகள்',
      specifications: 'விவரக்குறிப்புகள்',
      capacity: 'கொள்ளளவு',
      height: 'உயரம்',
      topDiameter: 'மேல் விட்டம்',
      bottomDiameter: 'கீழ் விட்டம்',
      weight: 'எடை',
      shelfLife: 'ஆயுள்',
      days: 'நாட்கள்',
      storage: 'சேமிப்பு வழிகாட்டுதல்கள்',
      storageDesc: 'காற்று புகாத பாத்திரத்தில் குளிர்ந்த மற்றும் உலர்ந்த இடத்தில் வைக்கவும். ஈரப்பதம் மற்றும் நேரடி வெயிலிலிருந்து விலக்கி வைக்கவும்.',
      reviews: 'மதிப்புரைகள்',
      noReviews: 'இன்னும் மதிப்புரைகள் இல்லை',
      addToCart: 'கார்ட்டில் சேர்',
      inStock: 'சரக்கு உள்ளது',
      outOfStock: 'சரக்கு இல்லை',
      ml: 'மிலி',
      mm: 'மிமீ',
      g: 'கிராம்',
    },
  };

  const t = content[locale as 'en' | 'ta'] || content.en;

  const [addedToCart, setAddedToCart] = useState(false);

  const handleAddToCart = async () => {
    try {
      const response = await fetch('/api/cart/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          variantId: selectedVariant.id,
          quantity,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to add to cart');
      }

      setAddedToCart(true);
      setTimeout(() => setAddedToCart(false), 3000);
    } catch (error) {
      console.error('Add to cart error:', error);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
      {/* Images */}
      <ImageGallery images={product.images} alt={product.name} />

      {/* Details */}
      <div>
        <h1 className="text-3xl font-bold text-foreground font-display mb-4">
          {product.name}
        </h1>

        {product.averageRating && (
          <div className="flex items-center gap-2 mb-4">
            <StarRating
              rating={product.averageRating}
              size="lg"
              showValue
              reviewCount={product.reviewCount}
            />
          </div>
        )}

        <p className="text-muted-foreground mb-6">{product.description}</p>

        {/* Price */}
        <div className="mb-6">
          <PriceDisplay pricePaise={selectedVariant.pricePaise} size="xl" />
        </div>

        {/* Variant Selection */}
        <div className="mb-6">
          <VariantSelector
            variants={product.variants}
            selectedId={selectedVariant.id}
            onSelect={setSelectedVariant}
            label={t.sizes}
            mlLabel={t.ml}
          />
        </div>

        {/* Quantity */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-foreground mb-3">Quantity</h3>
          <QuantitySelector value={quantity} onChange={setQuantity} />
        </div>

        {/* Add to Cart */}
        <div className="flex gap-3 mb-6">
          <Button
            onClick={handleAddToCart}
            disabled={!selectedVariant.inStock}
            className="flex-1"
            size="lg"
          >
            {selectedVariant.inStock ? t.addToCart : t.outOfStock}
          </Button>
          <WishlistButton
            productId={product.id}
            variantId={selectedVariant.id}
            className="border border-border rounded-lg px-3"
          />
        </div>
        {addedToCart && (
          <p className="text-sm text-green-600 mb-4" role="status">Added to cart successfully!</p>
        )}

        {/* Specifications */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t.specifications}</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-muted-foreground">{t.capacity}</dt>
                <dd className="font-medium">
                  {selectedVariant.capacityMl} {t.ml}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{t.height}</dt>
                <dd className="font-medium">
                  {selectedVariant.heightMm} {t.mm}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{t.topDiameter}</dt>
                <dd className="font-medium">
                  {selectedVariant.topDiameterMm} {t.mm}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{t.bottomDiameter}</dt>
                <dd className="font-medium">
                  {selectedVariant.bottomDiameterMm} {t.mm}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{t.weight}</dt>
                <dd className="font-medium">
                  {selectedVariant.weightG} {t.g}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{t.shelfLife}</dt>
                <dd className="font-medium">
                  {product.shelfLifeDays} {t.days}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        {/* Storage Instructions */}
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-lg">{t.storage}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{t.storageDesc}</p>
          </CardContent>
        </Card>

        {/* Reviews */}
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-foreground mb-4">{t.reviews}</h3>
          <ReviewList reviews={product.reviews} emptyLabel={t.noReviews} />

          <div className="mt-6">
            <ReviewForm productId={product.id} onSubmitted={() => window.location.reload()} />
          </div>
        </div>
      </div>
    </div>
  );
}
