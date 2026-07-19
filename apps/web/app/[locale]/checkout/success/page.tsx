'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';

interface CheckoutSuccessPageProps {
  params: Promise<{ locale: string }>;
}

export default function CheckoutSuccessPage({ params }: CheckoutSuccessPageProps) {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');

  const content = {
    en: {
      title: 'Order Confirmed!',
      message: 'Thank you for your order. We will process it shortly.',
      orderId: 'Order ID',
      continueShopping: 'Continue Shopping',
      viewOrders: 'View Orders',
    },
    ta: {
      title: 'ஆர்டர் உறுதிசெய்யப்பட்டது!',
      message: 'உங்கள் ஆர்டருக்கு நன்றி. நாங்கள் விரைவில் அதை செயலாக்குவோம்.',
      orderId: 'ஆர்டர் ஐடி',
      continueShopping: 'ஷாப்பிங்கைத் தொடரவும்',
      viewOrders: 'ஆர்டர்களைக் காண்க',
    },
  };

  const [locale, setLocale] = useState('en');
  useEffect(() => {
    let active = true;
    params.then((p) => {
      if (active) setLocale(p.locale);
    });
    return () => {
      active = false;
    };
  }, [params]);

  const t = content[locale as 'en' | 'ta'] || content.en;

  return (
    <div className="min-h-screen bg-muted py-12">
      <div className="max-w-md mx-auto px-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-foreground mb-2">{t.title}</h1>
              <p className="text-muted-foreground mb-6">{t.message}</p>
              {orderId && (
                <p className="text-sm text-muted-foreground mb-6">
                  {t.orderId}: <span className="font-mono">{orderId}</span>
                </p>
              )}
              <div className="flex flex-col gap-3">
                <Link href={`/${locale}/products`}>
                  <Button className="w-full">{t.continueShopping}</Button>
                </Link>
                <Link href={`/${locale}/orders`}>
                  <Button variant="secondary" className="w-full">
                    {t.viewOrders}
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
