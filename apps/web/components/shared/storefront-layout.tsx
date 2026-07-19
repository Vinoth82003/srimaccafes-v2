'use client';

import { usePathname } from 'next/navigation';
import { Header } from '@/components/shared/header';
import { Footer } from '@/components/shared/footer';
import { ToastProvider } from '@/components/ui/toast';

const HIDDEN_ROUTES = ['admin', 'b2b'];

function shouldHideChrome(pathname: string): boolean {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length < 2) return false;
  const routeSegment = segments[1];
  return HIDDEN_ROUTES.includes(routeSegment);
}

interface StorefrontLayoutProps {
  children: React.ReactNode;
  locale: string;
}

export function StorefrontLayout({ children, locale }: StorefrontLayoutProps) {
  const pathname = usePathname();
  const hideChrome = shouldHideChrome(pathname);

  if (hideChrome) {
    return (
      <ToastProvider>
        <main id="main-content" className="flex-1 page-enter">
          {children}
        </main>
      </ToastProvider>
    );
  }

  return (
    <>
      <a href="#main-content" className="skip-nav">
        Skip to content
      </a>
      <ToastProvider>
        <Header locale={locale} />
        <main id="main-content" className="flex-1 page-enter">
          {children}
        </main>
        <Footer locale={locale} />
      </ToastProvider>
    </>
  );
}
