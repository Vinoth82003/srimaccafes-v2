import type { Metadata } from 'next';
import { StorefrontLayout } from '@/components/shared/storefront-layout';

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export const metadata: Metadata = {
  robots: { index: true, follow: true },
};

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  const safeLocale = locale === 'ta' ? 'ta' : 'en';

  return (
    <StorefrontLayout locale={safeLocale}>
      {children}
    </StorefrontLayout>
  );
}
