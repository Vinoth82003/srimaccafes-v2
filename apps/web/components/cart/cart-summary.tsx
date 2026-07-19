import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface CartSummaryProps {
  subtotal: number;
  itemCount: number;
  locale: string;
  shippingPaise?: number | null;
  estimatedDays?: string | null;
  shippingLoading?: boolean;
}

export function CartSummary({ subtotal, itemCount, locale, shippingPaise, estimatedDays, shippingLoading }: CartSummaryProps) {
  const content = {
    en: {
      title: 'Order Summary',
      items: 'items',
      subtotal: 'Subtotal',
      shipping: 'Shipping',
      free: 'Free',
      calculatedAtCheckout: 'Calculated at checkout',
      total: 'Total',
      estimatedDelivery: 'Estimated delivery',
      days: 'days',
      calculating: 'Calculating...',
    },
    ta: {
      title: 'ஆர்டர் சுருக்கம்',
      items: 'பொருட்கள்',
      subtotal: 'உப-மொத்தம்',
      shipping: 'ஷிப்பிங்',
      free: 'இலவசம்',
      calculatedAtCheckout: 'செக்அவுட்டில் கணக்கிடப்படும்',
      total: 'மொத்தம்',
      estimatedDelivery: 'மதிப்பிடப்பட்ட டெலிவரி',
      days: 'நாட்கள்',
      calculating: 'கணக்கிடப்படுகிறது...',
    },
  };

  const t = content[locale as 'en' | 'ta'] || content.en;

  const formatPrice = (paise: number) => {
    return `₹${(paise / 100).toFixed(0)}`;
  };

  const isFreeShipping = shippingPaise === 0 && !shippingLoading;
  const totalPaise = subtotal + (shippingPaise ?? 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{t.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">
              {itemCount} {t.items}
            </span>
            <span className="font-medium">{formatPrice(subtotal)}</span>
          </div>

          <div className="border-t border-border pt-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t.subtotal}</span>
              <span className="font-medium">{formatPrice(subtotal)}</span>
            </div>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{t.shipping}</span>
            {shippingLoading ? (
              <span className="text-muted-foreground">{t.calculating}</span>
            ) : isFreeShipping || shippingPaise == null ? (
              <span className="text-green-600">{t.free}</span>
            ) : (
              <span className="font-medium">{formatPrice(shippingPaise)}</span>
            )}
          </div>

          {estimatedDays && !shippingLoading && (
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{t.estimatedDelivery}</span>
              <span>{estimatedDays} {t.days}</span>
            </div>
          )}

          <div className="border-t border-border pt-4">
            <div className="flex justify-between">
              <span className="font-semibold">{t.total}</span>
              <span className="font-bold text-lg">{formatPrice(totalPaise)}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
