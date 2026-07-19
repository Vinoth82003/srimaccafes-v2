import Image from 'next/image';
import { getLocalizedText } from '@/lib/i18n/utils';

interface CartItemProps {
  item: {
    id: string;
    productId: string;
    variantId: string;
    quantity: number;
    product: {
      id: string;
      name: string | Record<string, string>;
      slug: string;
      images: string[];
      category: string;
    };
    variant: {
      id: string;
      size: string;
      pricePaise: number;
      inStock: boolean;
    };
    subtotal: number;
  };
  locale: string;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemove: (itemId: string) => void;
}

export function CartItem({ item, locale, onUpdateQuantity, onRemove }: CartItemProps) {
  const content = {
    en: {
      size: 'Size',
      remove: 'Remove',
    },
    ta: {
      size: 'அளவு',
      remove: 'நீக்கு',
    },
  };

  const t = content[locale as 'en' | 'ta'] || content.en;
  const productName = getLocalizedText(item.product.name, locale, 'Product');

  const formatPrice = (paise: number) => {
    return `₹${(paise / 100).toFixed(0)}`;
  };

  return (
    <div className="flex gap-4 cart-item-enter">
      <div className="relative w-24 h-24 flex-shrink-0 bg-muted rounded-md overflow-hidden">
        {item.product.images[0] ? (
          <Image
            src={item.product.images[0]}
            alt={productName}
            fill
            sizes="80px"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-xs">
            No Image
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-foreground truncate">{productName}</h3>
        <p className="text-sm text-muted-foreground">
          {t.size}: {item.variant.size}
        </p>
        <p className="text-sm font-semibold text-primary-600">
          {formatPrice(item.variant.pricePaise)}
        </p>

        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
              aria-label="Decrease quantity"
              className="w-8 h-8 rounded border border-border flex items-center justify-center hover:bg-muted"
            >
              -
            </button>
            <span className="w-8 text-center text-sm" aria-live="polite">{item.quantity}</span>
            <button
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              aria-label="Increase quantity"
              className="w-8 h-8 rounded border border-border flex items-center justify-center hover:bg-muted"
            >
              +
            </button>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-semibold">{formatPrice(item.subtotal)}</span>
            <button
              onClick={() => onRemove(item.id)}
              className="text-sm text-red-600 hover:text-red-700"
            >
              {t.remove}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
